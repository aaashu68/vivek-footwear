import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_STORE_SETTINGS } from './db.ts';
import type {
  EmailDeliveryStatus,
  EnquiryRecord,
  EnquiryStatus,
  StoreSettings,
} from './db.ts';

export type SupabaseKeyType = 'secret' | 'publishable' | 'unknown' | 'none';

export interface SupabaseStatusInfo {
  urlConfigured: boolean;
  projectHost: string;
  keyType: SupabaseKeyType;
  active: boolean;
  tableReady: boolean;
  statusDetail: string;
}

interface RawSupabaseEnquiryRow {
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

interface RawSupabaseSettingsRow {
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

function classifySupabaseKey(key: string): SupabaseKeyType {
  if (!key) return 'none';
  if (key.startsWith('sb_secret_')) return 'secret';
  if (key.startsWith('sb_publishable_')) return 'publishable';

  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(parts[1], 'base64url').toString('utf8')
      ) as { role?: string };
      if (payload.role === 'service_role') return 'secret';
      if (payload.role === 'anon') return 'publishable';
    } catch {
      return 'unknown';
    }
  }
  return 'unknown';
}

function resolveSupabaseUrl(): { url: string; host: string } {
  const explicitUrl = process.env.SUPABASE_URL?.trim();
  if (explicitUrl) {
    try {
      const parsed = new URL(explicitUrl);
      if (parsed.protocol === 'https:') {
        return { url: parsed.origin, host: parsed.host };
      }
    } catch {
      return { url: '', host: '' };
    }
  }

  const projectId = process.env.SUPABASE_PROJECT_ID?.trim();
  if (projectId && /^[a-z0-9-]{8,40}$/i.test(projectId)) {
    const url = `https://${projectId}.supabase.co`;
    return { url, host: `${projectId}.supabase.co` };
  }

  return { url: '', host: '' };
}

function resolveSupabaseKey(): { key: string; keyType: SupabaseKeyType } {
  const candidates = [
    process.env.SUPABASE_SECRET_KEY?.trim() || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
    process.env.SUPABASE_KEY?.trim() || '',
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim() || '',
    process.env.SUPABASE_ANON_KEY?.trim() || '',
  ].filter(Boolean);

  for (const candidate of candidates) {
    const type = classifySupabaseKey(candidate);
    if (type === 'secret') {
      return { key: candidate, keyType: type };
    }
  }

  if (candidates.length > 0) {
    return {
      key: candidates[0],
      keyType: classifySupabaseKey(candidates[0]),
    };
  }

  return { key: '', keyType: 'none' };
}

let cachedClientKey = '';
let cachedClient: SupabaseClient | null = null;

function getSupabaseClient(allowPublishable = false): {
  client: SupabaseClient | null;
  url: string;
  host: string;
  keyType: SupabaseKeyType;
} {
  const { url, host } = resolveSupabaseUrl();
  const { key, keyType } = resolveSupabaseKey();

  if (!url || !key) {
    return { client: null, url, host, keyType };
  }

  if (keyType !== 'secret' && !(allowPublishable && keyType === 'publishable')) {
    return { client: null, url, host, keyType };
  }

  const signature = `${url}|${key}`;
  if (cachedClient && cachedClientKey === signature) {
    return { client: cachedClient, url, host, keyType };
  }

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  cachedClientKey = signature;
  return { client: cachedClient, url, host, keyType };
}

export function isSupabaseActive(): boolean {
  const { client } = getSupabaseClient(false);
  return client !== null;
}

export function isSupabaseWriteOnlyActive(): boolean {
  const { client, keyType } = getSupabaseClient(true);
  return client !== null && keyType === 'publishable';
}

export async function getSupabaseStatusInfo(): Promise<SupabaseStatusInfo> {
  const { url, host } = resolveSupabaseUrl();
  const { keyType } = resolveSupabaseKey();
  const { client } = getSupabaseClient(true);

  if (!url) {
    return {
      urlConfigured: false,
      projectHost: '',
      keyType,
      active: false,
      tableReady: false,
      statusDetail:
        'Set SUPABASE_URL (or SUPABASE_PROJECT_ID) and SUPABASE_SECRET_KEY (or SUPABASE_PUBLISHABLE_KEY) in environment Secrets to store enquiries in Supabase.',
    };
  }

  if (keyType === 'publishable' && client) {
    return {
      urlConfigured: true,
      projectHost: host,
      keyType,
      active: true,
      tableReady: true,
      statusDetail: `Connected to Supabase (${host}) in Write-Only mode: new enquiries are saved to Supabase. Add SUPABASE_SECRET_KEY in Secrets to read and manage Supabase records directly in Admin.`,
    };
  }

  if (keyType !== 'secret' || !client) {
    return {
      urlConfigured: true,
      projectHost: host,
      keyType,
      active: false,
      tableReady: false,
      statusDetail:
        'Add SUPABASE_SECRET_KEY (sb_secret_... or service_role) or SUPABASE_PUBLISHABLE_KEY in server Secrets to activate Supabase storage.',
    };
  }

  const { error } = await client
    .from('enquiries')
    .select('id', { count: 'exact', head: true });

  if (error) {
    return {
      urlConfigured: true,
      projectHost: host,
      keyType,
      active: true,
      tableReady: false,
      statusDetail:
        error.code === 'PGRST205'
          ? 'Supabase connected, but public.enquiries table was not found. Run the SQL query in your Supabase SQL Editor.'
          : `Supabase connection warning: ${error.message}`,
    };
  }

  return {
    urlConfigured: true,
    projectHost: host,
    keyType,
    active: true,
    tableReady: true,
    statusDetail: `Connected to Supabase (${host})`,
  };
}

function mapRow(row: RawSupabaseEnquiryRow): EnquiryRecord {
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

function requireClient(): SupabaseClient {
  const { client } = getSupabaseClient();
  if (!client) {
    throw new Error('Supabase server client is not configured.');
  }
  return client;
}

export async function supabaseInsertEnquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  ipAddress: string;
}): Promise<EnquiryRecord> {
  const client = requireClient();
  const now = new Date().toISOString();

  const { data, error } = await client
    .from('enquiries')
    .insert({
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      subject: input.subject,
      message: input.message,
      status: 'pending',
      email_customer_status: 'not_configured',
      email_owner_status: 'not_configured',
      ip_address: input.ipAddress,
      created_at: now,
      updated_at: now,
    })
    .select(
      'id, full_name, email, phone, subject, message, status, email_customer_status, email_owner_status, created_at, updated_at'
    )
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to insert enquiry into Supabase.');
  }

  return mapRow(data as RawSupabaseEnquiryRow);
}

export async function supabaseInsertEnquiryPublishable(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  ipAddress: string;
}): Promise<void> {
  const { client } = getSupabaseClient(true);
  if (!client) {
    throw new Error('Supabase publishable client is not configured.');
  }

  const now = new Date().toISOString();
  const { error } = await client.from('enquiries').insert({
    full_name: input.fullName,
    email: input.email,
    phone: input.phone,
    subject: input.subject,
    message: input.message,
    status: 'pending',
    email_customer_status: 'not_configured',
    email_owner_status: 'not_configured',
    ip_address: input.ipAddress,
    created_at: now,
    updated_at: now,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function supabaseUpdateEnquiryEmailStatus(
  id: number,
  customerStatus: EmailDeliveryStatus,
  ownerStatus: EmailDeliveryStatus
): Promise<void> {
  const client = requireClient();
  const now = new Date().toISOString();

  const { error } = await client
    .from('enquiries')
    .update({
      email_customer_status: customerStatus,
      email_owner_status: ownerStatus,
      updated_at: now,
    })
    .eq('id', id);

  if (error) {
    console.error('Supabase email status update error:', error.message);
  }
}

export async function supabaseGetEnquiryById(
  id: number
): Promise<EnquiryRecord | null> {
  const client = requireClient();

  const { data, error } = await client
    .from('enquiries')
    .select(
      'id, full_name, email, phone, subject, message, status, email_customer_status, email_owner_status, created_at, updated_at'
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapRow(data as RawSupabaseEnquiryRow) : null;
}

export async function supabaseListEnquiries(
  searchQuery?: string,
  statusFilter?: 'all' | EnquiryStatus
): Promise<{
  items: EnquiryRecord[];
  counts: { total: number; pending: number; resolved: number };
}> {
  const client = requireClient();

  let query = client
    .from('enquiries')
    .select(
      'id, full_name, email, phone, subject, message, status, email_customer_status, email_owner_status, created_at, updated_at'
    )
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });

  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter);
  }

  if (searchQuery && searchQuery.trim()) {
    const safeSearch = searchQuery.trim().replace(/[,().*%\\]/g, '').slice(0, 80);
    if (safeSearch) {
      query = query.or(
        `full_name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%,subject.ilike.%${safeSearch}%`
      );
    }
  }

  const [listRes, totalRes, pendingRes, resolvedRes] = await Promise.all([
    query,
    client.from('enquiries').select('id', { count: 'exact', head: true }),
    client
      .from('enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    client
      .from('enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'resolved'),
  ]);

  if (listRes.error) {
    throw new Error(listRes.error.message);
  }

  const rows = (listRes.data || []) as RawSupabaseEnquiryRow[];
  return {
    items: rows.map(mapRow),
    counts: {
      total: Number(totalRes.count ?? rows.length),
      pending: Number(pendingRes.count ?? 0),
      resolved: Number(resolvedRes.count ?? 0),
    },
  };
}

export async function supabaseUpdateEnquiryStatus(
  id: number,
  status: EnquiryStatus
): Promise<EnquiryRecord | null> {
  const client = requireClient();
  const now = new Date().toISOString();

  const { data, error } = await client
    .from('enquiries')
    .update({ status, updated_at: now })
    .eq('id', id)
    .select(
      'id, full_name, email, phone, subject, message, status, email_customer_status, email_owner_status, created_at, updated_at'
    )
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapRow(data as RawSupabaseEnquiryRow) : null;
}

export async function supabaseDeleteEnquiry(id: number): Promise<boolean> {
  const client = requireClient();

  const { data, error } = await client
    .from('enquiries')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(error.message);
  }

  return Array.isArray(data) && data.length > 0;
}

export async function supabaseGetAdminHash(): Promise<string | null> {
  const client = requireClient();
  const { data, error } = await client
    .from('admin_auth')
    .select('password_hash')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    return null;
  }

  const row = data as { password_hash?: string } | null;
  return row?.password_hash ?? null;
}

export async function supabaseClaimAdminHash(
  passwordHash: string
): Promise<boolean> {
  const client = requireClient();
  const now = new Date().toISOString();

  const { error } = await client.from('admin_auth').insert({
    id: 1,
    password_hash: passwordHash,
    created_at: now,
  });

  return !error;
}

export async function supabaseGetEffectiveStoreSettings(): Promise<StoreSettings> {
  const client = requireClient();
  const { data } = await client
    .from('store_settings')
    .select(
      'phone, whatsapp_number, email, address, lat, lng, hours, instagram_url, facebook_url'
    )
    .eq('id', 1)
    .maybeSingle();

  const row = data as RawSupabaseSettingsRow | null;

  return {
    phone:
      process.env.BUSINESS_PHONE?.trim() ||
      row?.phone ||
      DEFAULT_STORE_SETTINGS.phone,
    whatsappNumber:
      process.env.BUSINESS_WHATSAPP_NUMBER?.trim() ||
      row?.whatsapp_number ||
      DEFAULT_STORE_SETTINGS.whatsappNumber,
    email:
      process.env.BUSINESS_EMAIL?.trim() ||
      row?.email ||
      DEFAULT_STORE_SETTINGS.email,
    address:
      process.env.BUSINESS_ADDRESS?.trim() ||
      row?.address ||
      DEFAULT_STORE_SETTINGS.address,
    lat:
      process.env.BUSINESS_LAT?.trim() || row?.lat || DEFAULT_STORE_SETTINGS.lat,
    lng:
      process.env.BUSINESS_LNG?.trim() || row?.lng || DEFAULT_STORE_SETTINGS.lng,
    hours:
      process.env.BUSINESS_HOURS?.trim() ||
      row?.hours ||
      DEFAULT_STORE_SETTINGS.hours,
    instagramUrl:
      process.env.BUSINESS_INSTAGRAM_URL?.trim() ||
      row?.instagram_url ||
      DEFAULT_STORE_SETTINGS.instagramUrl,
    facebookUrl:
      process.env.BUSINESS_FACEBOOK_URL?.trim() ||
      row?.facebook_url ||
      DEFAULT_STORE_SETTINGS.facebookUrl,
  };
}

export async function supabaseSaveStoreSettings(
  settings: StoreSettings
): Promise<StoreSettings> {
  const client = requireClient();
  const now = new Date().toISOString();

  const { error } = await client.from('store_settings').upsert(
    {
      id: 1,
      phone: settings.phone,
      whatsapp_number: settings.whatsappNumber,
      email: settings.email,
      address: settings.address,
      lat: settings.lat,
      lng: settings.lng,
      hours: settings.hours,
      instagram_url: settings.instagramUrl,
      facebook_url: settings.facebookUrl,
      updated_at: now,
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(error.message);
  }

  return supabaseGetEffectiveStoreSettings();
}
