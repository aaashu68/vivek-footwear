import path from 'node:path';
import {
  claimAdminHash as sqliteClaimAdminHash,
  deleteEnquiry as sqliteDeleteEnquiry,
  getAdminHash as sqliteGetAdminHash,
  getEffectiveStoreSettings as sqliteGetEffectiveStoreSettings,
  getEnquiryById as sqliteGetEnquiryById,
  insertEnquiry as sqliteInsertEnquiry,
  isServerlessRuntime,
  listEnquiries as sqliteListEnquiries,
  resolvedDatabasePath,
  saveStoreSettings as sqliteSaveStoreSettings,
  updateEnquiryEmailStatus as sqliteUpdateEnquiryEmailStatus,
  updateEnquiryStatus as sqliteUpdateEnquiryStatus,
} from './db.ts';
import type {
  EmailDeliveryStatus,
  EnquiryRecord,
  EnquiryStatus,
  StoreSettings,
} from './db.ts';
import {
  getSupabaseStatusInfo,
  isSupabaseActive,
  isSupabaseWriteOnlyActive,
  supabaseClaimAdminHash,
  supabaseDeleteEnquiry,
  supabaseGetAdminHash,
  supabaseGetEffectiveStoreSettings,
  supabaseGetEnquiryById,
  supabaseInsertEnquiry,
  supabaseInsertEnquiryPublishable,
  supabaseListEnquiries,
  supabaseSaveStoreSettings,
  supabaseUpdateEnquiryEmailStatus,
  supabaseUpdateEnquiryStatus,
} from './supabase.ts';
import type { SupabaseStatusInfo } from './supabase.ts';

export type {
  EmailDeliveryStatus,
  EnquiryRecord,
  EnquiryStatus,
  StoreSettings,
} from './db.ts';

export interface DatabaseStatusSummary {
  backend: 'supabase' | 'sqlite';
  databaseLabel: string;
  supabase: SupabaseStatusInfo;
}

export async function getDatabaseStatus(): Promise<DatabaseStatusSummary> {
  const supabase = await getSupabaseStatusInfo();
  if (supabase.active) {
    const label =
      supabase.keyType === 'publishable'
        ? `Supabase (${supabase.projectHost} — Write-Only) + Local Admin`
        : supabase.tableReady
          ? `Supabase (${supabase.projectHost})`
          : `Supabase (${supabase.projectHost} — schema setup needed)`;

    return {
      backend: 'supabase',
      databaseLabel: label,
      supabase,
    };
  }

  return {
    backend: 'sqlite',
    databaseLabel: isServerlessRuntime
      ? 'Serverless SQLite (/tmp ephemeral — configure Supabase Secrets)'
      : `SQLite (${path.basename(resolvedDatabasePath)})`,
    supabase,
  };
}

export async function insertEnquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  ipAddress: string;
}): Promise<EnquiryRecord> {
  if (isSupabaseActive()) {
    return supabaseInsertEnquiry(input);
  }
  if (isSupabaseWriteOnlyActive()) {
    await supabaseInsertEnquiryPublishable(input);
    return sqliteInsertEnquiry(input);
  }
  return sqliteInsertEnquiry(input);
}

export async function updateEnquiryEmailStatus(
  id: number,
  customerStatus: EmailDeliveryStatus,
  ownerStatus: EmailDeliveryStatus
): Promise<void> {
  if (isSupabaseActive()) {
    await supabaseUpdateEnquiryEmailStatus(id, customerStatus, ownerStatus);
    return;
  }
  sqliteUpdateEnquiryEmailStatus(id, customerStatus, ownerStatus);
}

export async function getEnquiryById(id: number): Promise<EnquiryRecord | null> {
  if (isSupabaseActive()) {
    return supabaseGetEnquiryById(id);
  }
  return sqliteGetEnquiryById(id);
}

export async function listEnquiries(
  searchQuery?: string,
  statusFilter?: 'all' | EnquiryStatus
): Promise<{
  items: EnquiryRecord[];
  counts: { total: number; pending: number; resolved: number };
}> {
  if (isSupabaseActive()) {
    return supabaseListEnquiries(searchQuery, statusFilter);
  }
  return sqliteListEnquiries(searchQuery, statusFilter);
}

export async function updateEnquiryStatus(
  id: number,
  status: EnquiryStatus
): Promise<EnquiryRecord | null> {
  if (isSupabaseActive()) {
    return supabaseUpdateEnquiryStatus(id, status);
  }
  return sqliteUpdateEnquiryStatus(id, status);
}

export async function deleteEnquiry(id: number): Promise<boolean> {
  if (isSupabaseActive()) {
    return supabaseDeleteEnquiry(id);
  }
  return sqliteDeleteEnquiry(id);
}

export async function getAdminHash(): Promise<string | null> {
  if (isSupabaseActive()) {
    const supabaseHash = await supabaseGetAdminHash();
    if (supabaseHash) return supabaseHash;
  }
  return sqliteGetAdminHash();
}

export async function claimAdminHash(passwordHash: string): Promise<boolean> {
  if (isSupabaseActive()) {
    const claimedInSupabase = await supabaseClaimAdminHash(passwordHash);
    if (claimedInSupabase) return true;
  }
  return sqliteClaimAdminHash(passwordHash);
}

export async function getEffectiveStoreSettings(): Promise<StoreSettings> {
  if (isSupabaseActive()) {
    try {
      return await supabaseGetEffectiveStoreSettings();
    } catch {
      return sqliteGetEffectiveStoreSettings();
    }
  }
  return sqliteGetEffectiveStoreSettings();
}

export async function saveStoreSettings(
  settings: StoreSettings
): Promise<StoreSettings> {
  if (isSupabaseActive()) {
    try {
      return await supabaseSaveStoreSettings(settings);
    } catch (err) {
      console.error('Supabase store settings save error:', err);
      return sqliteSaveStoreSettings(settings);
    }
  }
  return sqliteSaveStoreSettings(settings);
}
