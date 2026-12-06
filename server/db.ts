import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export type EnquiryStatus = 'pending' | 'resolved';
export type EmailDeliveryStatus = 'sent' | 'failed' | 'not_configured';

export interface EnquiryRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  emailCustomerStatus: EmailDeliveryStatus;
  emailOwnerStatus: EmailDeliveryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  lat: string;
  lng: string;
  hours: string;
  instagramUrl: string;
  facebookUrl: string;
}

interface RawEnquiryRow {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  email_customer_status: EmailDeliveryStatus;
  email_owner_status: EmailDeliveryStatus;
  created_at: string;
  updated_at: string;
}

interface RawSettingsRow {
  phone: string;
  whatsapp_number: string;
  email: string;
  address: string;
  lat: string;
  lng: string;
  hours: string;
  instagram_url: string;
  facebook_url: string;
}

interface SqliteStatement {
  run: (...params: Array<string | number>) => {
    lastInsertRowid: number | bigint;
    changes: number;
  };
  get: (...params: Array<string | number>) => unknown;
  all: (...params: Array<string | number>) => unknown[];
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

export const isServerlessRuntime = Boolean(
  process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.LAMBDA_TASK_ROOT
);

const configuredPath = process.env.DATABASE_PATH?.trim();
export const resolvedDatabasePath = configuredPath
  ? path.resolve(process.cwd(), configuredPath)
  : isServerlessRuntime
    ? path.join(os.tmpdir(), 'vivek-footwear-enquiries.db')
    : path.resolve(process.cwd(), './data/enquiries.db');

let sqliteInstance: SqliteDatabase | null = null;

function getDb(): SqliteDatabase {
  if (sqliteInstance) return sqliteInstance;

  const getBuiltin = (
    process as unknown as {
      getBuiltinModule?: (id: string) => {
        DatabaseSync?: new (filePath: string) => SqliteDatabase;
      };
    }
  ).getBuiltinModule;

  const sqliteMod = getBuiltin?.('node:sqlite');
  if (!sqliteMod?.DatabaseSync) {
    throw new Error(
      'Built-in node:sqlite is unavailable in this Node runtime. Configure Supabase environment variables for database storage.'
    );
  }

  fs.mkdirSync(path.dirname(resolvedDatabasePath), { recursive: true });
  const db = new sqliteMod.DatabaseSync(resolvedDatabasePath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'resolved')),
      email_customer_status TEXT NOT NULL DEFAULT 'not_configured',
      email_owner_status TEXT NOT NULL DEFAULT 'not_configured',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);

    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      phone TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      lat TEXT NOT NULL DEFAULT '',
      lng TEXT NOT NULL DEFAULT '',
      hours TEXT NOT NULL DEFAULT '',
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
  `);

  sqliteInstance = db;
  return db;
}

function mapEnquiry(row: RawEnquiryRow): EnquiryRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    status: row.status,
    emailCustomerStatus: row.email_customer_status,
    emailOwnerStatus: row.email_owner_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function insertEnquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  ipAddress: string;
}): EnquiryRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO enquiries (
      full_name, email, phone, subject, message, status,
      email_customer_status, email_owner_status, ip_address,
      created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, 'pending', 'not_configured', 'not_configured', ?, ?, ?)
  `);
  const result = stmt.run(
    input.fullName,
    input.email,
    input.phone,
    input.subject,
    input.message,
    input.ipAddress,
    now,
    now
  );
  const id = Number(result.lastInsertRowid);
  const created = getEnquiryById(id);
  if (!created) {
    throw new Error('Failed to load inserted enquiry.');
  }
  return created;
}

export function updateEnquiryEmailStatus(
  id: number,
  customerStatus: EmailDeliveryStatus,
  ownerStatus: EmailDeliveryStatus
): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE enquiries
    SET email_customer_status = ?, email_owner_status = ?, updated_at = ?
    WHERE id = ?
  `).run(customerStatus, ownerStatus, now, id);
}

export function getEnquiryById(id: number): EnquiryRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, full_name, email, phone, subject, message, status,
              email_customer_status, email_owner_status, created_at, updated_at
       FROM enquiries
       WHERE id = ?`
    )
    .get(id) as RawEnquiryRow | undefined;

  return row ? mapEnquiry(row) : null;
}

export function listEnquiries(
  searchQuery?: string,
  statusFilter?: 'all' | EnquiryStatus
): {
  items: EnquiryRecord[];
  counts: { total: number; pending: number; resolved: number };
} {
  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string> = [];

  if (statusFilter && statusFilter !== 'all') {
    conditions.push('status = ?');
    params.push(statusFilter);
  }

  if (searchQuery && searchQuery.trim()) {
    const pattern = `%${searchQuery.trim()}%`;
    conditions.push('(full_name LIKE ? OR email LIKE ? OR subject LIKE ?)');
    params.push(pattern, pattern, pattern);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const rows = db
    .prepare(
      `SELECT id, full_name, email, phone, subject, message, status,
              email_customer_status, email_owner_status, created_at, updated_at
       FROM enquiries
       ${whereClause}
       ORDER BY datetime(created_at) DESC, id DESC`
    )
    .all(...params) as unknown as RawEnquiryRow[];

  const countRow = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved
       FROM enquiries`
    )
    .get() as { total: number; pending: number | null; resolved: number | null };

  return {
    items: rows.map(mapEnquiry),
    counts: {
      total: Number(countRow.total ?? 0),
      pending: Number(countRow.pending ?? 0),
      resolved: Number(countRow.resolved ?? 0),
    },
  };
}

export function updateEnquiryStatus(
  id: number,
  status: EnquiryStatus
): EnquiryRecord | null {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare('UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, now, id);
  if (result.changes === 0) return null;
  return getEnquiryById(id);
}

export function deleteEnquiry(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAdminHash(): string | null {
  try {
    const db = getDb();
    const row = db
      .prepare('SELECT password_hash FROM admin_auth WHERE id = 1')
      .get() as { password_hash: string } | undefined;
    return row ? row.password_hash : null;
  } catch {
    return null;
  }
}

export function claimAdminHash(passwordHash: string): boolean {
  const db = getDb();
  const now = new Date().toISOString();
  try {
    const result = db
      .prepare(
        'INSERT INTO admin_auth (id, password_hash, created_at) VALUES (1, ?, ?)'
      )
      .run(passwordHash, now);
    return result.changes === 1;
  } catch {
    return false;
  }
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  phone: '+91 8979651225',
  whatsappNumber: '918979651225',
  email: 'porwalvivek832@gmail.com',
  address: 'Ganj Muhal, Lakhna, Etawah, Pin Code - 206127',
  lat: '',
  lng: '',
  hours: '',
  instagramUrl:
    'https://www.instagram.com/invites/contact/?utm_source=ig_contact_invite&utm_medium=copy_link&utm_content=kxulu2c',
  facebookUrl: 'https://www.facebook.com/share/1D4TkUGjmP/',
};

export function getEffectiveStoreSettings(): StoreSettings {
  let dbRow: RawSettingsRow | undefined;
  try {
    const db = getDb();
    dbRow = db
      .prepare(
        `SELECT phone, whatsapp_number, email, address, lat, lng, hours,
                instagram_url, facebook_url
         FROM store_settings
         WHERE id = 1`
      )
      .get() as RawSettingsRow | undefined;
  } catch {
    dbRow = undefined;
  }

  return {
    phone:
      process.env.BUSINESS_PHONE?.trim() ||
      dbRow?.phone ||
      DEFAULT_STORE_SETTINGS.phone,
    whatsappNumber:
      process.env.BUSINESS_WHATSAPP_NUMBER?.trim() ||
      dbRow?.whatsapp_number ||
      DEFAULT_STORE_SETTINGS.whatsappNumber,
    email:
      process.env.BUSINESS_EMAIL?.trim() ||
      dbRow?.email ||
      DEFAULT_STORE_SETTINGS.email,
    address:
      process.env.BUSINESS_ADDRESS?.trim() ||
      dbRow?.address ||
      DEFAULT_STORE_SETTINGS.address,
    lat: process.env.BUSINESS_LAT?.trim() || dbRow?.lat || DEFAULT_STORE_SETTINGS.lat,
    lng: process.env.BUSINESS_LNG?.trim() || dbRow?.lng || DEFAULT_STORE_SETTINGS.lng,
    hours:
      process.env.BUSINESS_HOURS?.trim() ||
      dbRow?.hours ||
      DEFAULT_STORE_SETTINGS.hours,
    instagramUrl:
      process.env.BUSINESS_INSTAGRAM_URL?.trim() ||
      dbRow?.instagram_url ||
      DEFAULT_STORE_SETTINGS.instagramUrl,
    facebookUrl:
      process.env.BUSINESS_FACEBOOK_URL?.trim() ||
      dbRow?.facebook_url ||
      DEFAULT_STORE_SETTINGS.facebookUrl,
  };
}

export function saveStoreSettings(settings: StoreSettings): StoreSettings {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO store_settings (
       id, phone, whatsapp_number, email, address, lat, lng, hours,
       instagram_url, facebook_url, updated_at
     )
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       phone = excluded.phone,
       whatsapp_number = excluded.whatsapp_number,
       email = excluded.email,
       address = excluded.address,
       lat = excluded.lat,
       lng = excluded.lng,
       hours = excluded.hours,
       instagram_url = excluded.instagram_url,
       facebook_url = excluded.facebook_url,
       updated_at = excluded.updated_at`
  ).run(
    settings.phone,
    settings.whatsappNumber,
    settings.email,
    settings.address,
    settings.lat,
    settings.lng,
    settings.hours,
    settings.instagramUrl,
    settings.facebookUrl,
    now
  );

  return getEffectiveStoreSettings();
}
