import { useState, useEffect, useCallback, FormEvent } from 'react';
import {
  ArrowLeft,
  Lock,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  Eye,
  LogOut,
  Mail,
  Phone,
  AlertCircle,
  Loader2,
  Settings,
  Inbox,
  X,
} from 'lucide-react';
import { PublicStoreConfig } from '../data/brandData';

type AuthMode = 'env' | 'claimed' | 'unclaimed';
type EnquiryStatus = 'pending' | 'resolved';

interface AdminEnquiry {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  emailCustomerStatus: 'sent' | 'failed' | 'not_configured';
  emailOwnerStatus: 'sent' | 'failed' | 'not_configured';
  createdAt: string;
  updatedAt: string;
}

interface SystemStatus {
  databaseConnected: boolean;
  databaseBackend?: 'supabase' | 'sqlite';
  databaseFile: string;
  supabase?: {
    urlConfigured: boolean;
    projectHost: string;
    keyType: 'secret' | 'publishable' | 'unknown' | 'none';
    active: boolean;
    tableReady: boolean;
    statusDetail: string;
  };
  smtpConfigured: boolean;
  ownerEmailConfigured: boolean;
  whatsappConfigured: boolean;
  addressConfigured: boolean;
}

interface StoreSettingsForm {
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

interface EnvLocks {
  phone: boolean;
  whatsappNumber: boolean;
  email: boolean;
  address: boolean;
  lat: boolean;
  lng: boolean;
  hours: boolean;
  instagramUrl: boolean;
  facebookUrl: boolean;
}

interface AdminDashboardProps {
  onBackHome: () => void;
  onConfigUpdated: (updated: PublicStoreConfig) => void;
}

export function AdminDashboard({
  onBackHome,
  onConfigUpdated,
}: AdminDashboardProps) {
  // Token kept strictly in React memory state (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [activeTab, setActiveTab] = useState<'enquiries' | 'settings'>(
    'enquiries'
  );
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, resolved: 0 });
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [loadingList, setLoadingList] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiry | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const [settingsForm, setSettingsForm] = useState<StoreSettingsForm>({
    phone: '',
    whatsappNumber: '',
    email: '',
    address: '',
    lat: '',
    lng: '',
    hours: '',
    instagramUrl: '',
    facebookUrl: '',
  });
  const [envLocks, setEnvLocks] = useState<EnvLocks>({
    phone: false,
    whatsappNumber: false,
    email: false,
    address: false,
    lat: false,
    lng: false,
    hours: false,
    instagramUrl: false,
    facebookUrl: false,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as { mode: AuthMode };
      setAuthMode(data.mode);
    } catch {
      setAuthError('Unable to reach server authentication service.');
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const fetchEnquiries = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    setActionError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);

      const res = await fetch(`/api/admin/enquiries?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Please sign in again.');
        return;
      }

      const data = (await res.json()) as {
        enquiries: AdminEnquiry[];
        counts: { total: number; pending: number; resolved: number };
        settings: StoreSettingsForm;
        envLocks: EnvLocks;
        systemStatus: SystemStatus;
        error?: string;
      };

      if (!res.ok) {
        setActionError(data.error || 'Failed to load enquiries.');
        return;
      }

      setEnquiries(data.enquiries);
      setCounts(data.counts);
      setSystemStatus(data.systemStatus);
      setSettingsForm(data.settings);
      setEnvLocks(data.envLocks);
    } catch {
      setActionError('Network error while loading enquiries.');
    } finally {
      setLoadingList(false);
    }
  }, [token, searchQuery, statusFilter]);

  useEffect(() => {
    if (token) {
      void fetchEnquiries();
    }
  }, [token, fetchEnquiries]);

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (password.length < 8) {
      setAuthError('Admin password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not initialize admin access.');
        await checkAuthStatus();
        return;
      }
      setToken(data.token);
      setAuthMode('claimed');
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error while initializing admin password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid password.');
        return;
      }
      setToken(data.token);
      setPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleViewDetails = async (id: number) => {
    if (!token) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as {
        enquiry?: AdminEnquiry;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        setActionError(data.error || 'Failed to load enquiry details.');
        return;
      }
      setSelectedEnquiry(data.enquiry);
    } catch {
      setActionError('Unable to load enquiry details.');
    }
  };

  const handleToggleStatus = async (item: AdminEnquiry) => {
    if (!token) return;
    const nextStatus: EnquiryStatus =
      item.status === 'pending' ? 'resolved' : 'pending';
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as {
        enquiry?: AdminEnquiry;
        error?: string;
      };
      if (!res.ok || !data.enquiry) {
        setActionError(data.error || 'Failed to update enquiry status.');
        return;
      }
      if (selectedEnquiry?.id === item.id) {
        setSelectedEnquiry(data.enquiry);
      }
      await fetchEnquiries();
    } catch {
      setActionError('Network error while updating status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      if (!res.ok) {
        setActionError('Unable to delete enquiry.');
        return;
      }
      if (selectedEnquiry?.id === id) {
        setSelectedEnquiry(null);
      }
      setConfirmDeleteId(null);
      await fetchEnquiries();
    } catch {
      setActionError('Network error while deleting enquiry.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    setSettingsFeedback(null);
    setActionError(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsForm),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = (await res.json()) as {
        settings?: StoreSettingsForm;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        setActionError(data.error || 'Could not save store settings.');
        return;
      }

      setSettingsForm(data.settings);
      setSettingsFeedback('Store contact and map details saved.');
      const publicRes = await fetch('/api/public-config');
      if (publicRes.ok) {
        const publicPayload = (await publicRes.json()) as PublicStoreConfig;
        onConfigUpdated(publicPayload);
      }
      await fetchEnquiries();
    } catch {
      setActionError('Network error while saving settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] pt-24 pb-24 text-[#111110]">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DACB] pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#6E665C] hover:text-[#111110] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Brand Showcase</span>
          </button>

          {token && (
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setSelectedEnquiry(null);
              }}
              className="inline-flex items-center gap-2 border border-[#D8CEBE] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] hover:bg-[#111110] hover:text-[#FAF8F5] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>

        {/* Unauthenticated Gate */}
        {!token ? (
          <div className="mx-auto mt-16 max-w-md border border-[#E3DACB] bg-white p-8 md:p-10">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#9E7E49]">
              <Lock className="h-4 w-4" />
              <span>Protected Store Portal</span>
            </div>

            {authMode === null ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-[#4A443D]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Checking authentication status…</span>
              </div>
            ) : authMode === 'unclaimed' ? (
              <>
                <h1 className="mt-3 font-serif text-3xl font-medium text-[#111110]">
                  Initialize Admin Password
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#4A443D]">
                  No <code className="bg-[#FAF8F5] px-1">ADMIN_PASSWORD</code> environment secret is set yet. Claim your one-time store admin password below to protect enquiry management.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-setup-pass"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4A443D]"
                    >
                      Create Admin Password (min 8 chars)
                    </label>
                    <input
                      id="admin-setup-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-4 py-3 text-sm focus:border-[#111110] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-setup-confirm"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4A443D]"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="admin-setup-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-2 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-4 py-3 text-sm focus:border-[#111110] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authLoading ? 'Securing Portal…' : 'Set Admin Password & Enter'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="mt-3 font-serif text-3xl font-medium text-[#111110]">
                  Admin Sign In
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#4A443D]">
                  Enter your store administrator password to view customer enquiries and manage store settings.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-login-pass"
                      className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#4A443D]"
                    >
                      Admin Password
                    </label>
                    <input
                      id="admin-login-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-4 py-3 text-sm focus:border-[#111110] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authLoading ? 'Verifying…' : 'Sign In to Dashboard'}
                  </button>
                </form>
              </>
            )}
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="mt-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#9E7E49]">
                  Vivek Footwear Administration
                </p>
                <h1 className="mt-2 font-serif text-4xl font-medium text-[#111110]">
                  Enquiries &amp; Store Management
                </h1>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className={`inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    activeTab === 'enquiries'
                      ? 'bg-[#111110] text-[#FAF8F5]'
                      : 'bg-[#EFE9DF] text-[#4A443D] hover:bg-[#E3DACB]'
                  }`}
                >
                  <Inbox className="h-3.5 w-3.5" />
                  <span>Enquiries ({counts.total})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`inline-flex min-h-[40px] items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-[#111110] text-[#FAF8F5]'
                      : 'bg-[#EFE9DF] text-[#4A443D] hover:bg-[#E3DACB]'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Store Settings</span>
                </button>
              </div>
            </div>

            {actionError && (
              <div
                role="alert"
                className="mt-6 flex items-center gap-2 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {activeTab === 'enquiries' ? (
              <div className="mt-8 space-y-8">
                {/* Summary Strip */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="border border-[#E3DACB] bg-white p-6">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6E665C]">
                      Total Enquiries
                    </p>
                    <p className="mt-2 font-serif text-3xl font-medium text-[#111110] tabular-nums">
                      {counts.total}
                    </p>
                  </div>
                  <div className="border border-[#E3DACB] bg-white p-6">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6E665C]">
                      Pending Review
                    </p>
                    <p className="mt-2 font-serif text-3xl font-medium text-[#9E7E49] tabular-nums">
                      {counts.pending}
                    </p>
                  </div>
                  <div className="border border-[#E3DACB] bg-white p-6">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#6E665C]">
                      Resolved
                    </p>
                    <p className="mt-2 font-serif text-3xl font-medium text-[#111110] tabular-nums">
                      {counts.resolved}
                    </p>
                  </div>
                </div>

                {/* Search & Filter Controls */}
                <div className="flex flex-col gap-4 border border-[#E3DACB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E665C]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search enquiries by name, email, or subject…"
                      aria-label="Search enquiries by name or email"
                      className="w-full border border-[#D8CEBE] bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm text-[#111110] placeholder:text-[#8C8478] focus:border-[#111110] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(['all', 'pending', 'resolved'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          statusFilter === status
                            ? 'bg-[#111110] text-[#FAF8F5]'
                            : 'bg-[#EFE9DF] text-[#4A443D] hover:bg-[#E3DACB]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Enquiries List + Detail Split */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7 space-y-3">
                    {loadingList ? (
                      <div className="flex items-center justify-center border border-[#E3DACB] bg-white p-12 text-sm text-[#6E665C]">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        <span>Loading enquiries…</span>
                      </div>
                    ) : enquiries.length === 0 ? (
                      <div className="border border-[#E3DACB] bg-white p-12 text-center">
                        <p className="font-serif text-2xl text-[#111110]">
                          No Enquiries Found
                        </p>
                        <p className="mt-2 text-sm text-[#6E665C]">
                          {searchQuery || statusFilter !== 'all'
                            ? 'Try adjusting your search or status filter.'
                            : 'Customer enquiries submitted through the Contact form will appear here.'}
                        </p>
                      </div>
                    ) : (
                      enquiries.map((item) => {
                        const isSelected = selectedEnquiry?.id === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`border bg-white p-6 transition-colors ${
                              isSelected
                                ? 'border-[#111110]'
                                : 'border-[#E3DACB] hover:border-[#C5A46D]'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2 text-xs text-[#6E665C] tabular-nums">
                                  <span>#VF-{String(item.id).padStart(4, '0')}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {new Date(item.createdAt).toLocaleDateString(
                                      undefined,
                                      {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                      }
                                    )}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={
                                      item.status === 'resolved'
                                        ? 'font-semibold text-emerald-800'
                                        : 'font-semibold text-[#9E7E49]'
                                    }
                                  >
                                    {item.status === 'resolved'
                                      ? 'Resolved'
                                      : 'Pending'}
                                  </span>
                                </div>
                                <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#111110]">
                                  {item.fullName}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#4A443D]">
                                  {item.email} · <span className="tabular-nums">{item.phone}</span>
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleViewDetails(item.id)}
                                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#D8CEBE] px-3 py-1.5 text-xs font-medium text-[#111110] hover:border-[#111110] cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>Details</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleToggleStatus(item)}
                                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#D8CEBE] px-3 py-1.5 text-xs font-medium text-[#111110] hover:bg-[#EFE9DF] cursor-pointer"
                                >
                                  {item.status === 'pending' ? (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                                      <span>Resolve</span>
                                    </>
                                  ) : (
                                    <>
                                      <Clock className="h-3.5 w-3.5 text-[#9E7E49]" />
                                      <span>Reopen</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            <p className="mt-3 text-sm font-medium text-[#111110]">
                              {item.subject}
                            </p>
                            <p className="mt-1 line-clamp-2 text-sm text-[#4A443D]">
                              {item.message}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Detail Panel */}
                  <div className="lg:col-span-5">
                    {selectedEnquiry ? (
                      <div className="sticky top-24 border border-[#E3DACB] bg-white p-7">
                        <div className="flex items-start justify-between gap-4 border-b border-[#EFE9DF] pb-4">
                          <div>
                            <p className="text-xs text-[#9E7E49] tabular-nums">
                              Enquiry #VF-{String(selectedEnquiry.id).padStart(4, '0')}
                            </p>
                            <h3 className="mt-1 font-serif text-2xl font-medium text-[#111110]">
                              {selectedEnquiry.fullName}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(null)}
                            aria-label="Close detail panel"
                            className="p-1.5 text-[#6E665C] hover:text-[#111110] cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <dl className="mt-5 space-y-3 text-sm">
                          <div className="flex items-center gap-2 text-[#4A443D]">
                            <Mail className="h-4 w-4 text-[#9E7E49]" />
                            <a
                              href={`mailto:${selectedEnquiry.email}`}
                              className="hover:underline"
                            >
                              {selectedEnquiry.email}
                            </a>
                          </div>
                          <div className="flex items-center gap-2 text-[#4A443D] tabular-nums">
                            <Phone className="h-4 w-4 text-[#9E7E49]" />
                            <a
                              href={`tel:${selectedEnquiry.phone.replace(/[^\d+]/g, '')}`}
                              className="hover:underline"
                            >
                              {selectedEnquiry.phone}
                            </a>
                          </div>
                          <div className="pt-2">
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                              Subject
                            </dt>
                            <dd className="mt-1 font-medium text-[#111110]">
                              {selectedEnquiry.subject}
                            </dd>
                          </div>
                          <div className="pt-2">
                            <dt className="text-xs font-semibold uppercase tracking-wider text-[#6E665C]">
                              Message
                            </dt>
                            <dd className="mt-1 whitespace-pre-wrap leading-relaxed text-[#4A443D]">
                              {selectedEnquiry.message}
                            </dd>
                          </div>
                          <div className="border-t border-[#EFE9DF] pt-3 text-xs text-[#6E665C]">
                            <p>
                              Status:{' '}
                              <strong className="text-[#111110] capitalize">
                                {selectedEnquiry.status}
                              </strong>
                            </p>
                            <p className="mt-1">
                              Customer Email: {selectedEnquiry.emailCustomerStatus} · Owner Alert: {selectedEnquiry.emailOwnerStatus}
                            </p>
                          </div>
                        </dl>

                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EFE9DF] pt-5">
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(selectedEnquiry)}
                            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 bg-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] transition-colors cursor-pointer"
                          >
                            {selectedEnquiry.status === 'pending'
                              ? 'Mark as Resolved'
                              : 'Mark as Pending'}
                          </button>

                          {confirmDeleteId === selectedEnquiry.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleDelete(selectedEnquiry.id)}
                                className="min-h-[40px] bg-red-700 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-red-800 cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[40px] border border-[#D8CEBE] px-3 py-2 text-xs text-[#4A443D] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                              className="inline-flex min-h-[40px] items-center gap-1.5 border border-red-200 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="border border-[#E3DACB] bg-white p-8 text-center text-sm text-[#6E665C]">
                        Select an enquiry to view full details, update its status, or remove it.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Store Settings & Integration Status */
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5 space-y-6">
                  <div className="border border-[#E3DACB] bg-white p-7">
                    <h2 className="font-serif text-2xl font-medium text-[#111110]">
                      Backend Integration Status
                    </h2>
                    <p className="mt-1 text-xs text-[#6E665C]">
                      Live status of server environment configuration and database persistence.
                    </p>

                    {systemStatus && (
                      <>
                        <dl className="mt-5 space-y-3 border-t border-[#EFE9DF] pt-4 text-sm">
                          <div className="flex items-center justify-between gap-3">
                            <dt className="text-[#4A443D]">Enquiry Database</dt>
                            <dd
                              className={`text-right text-xs font-semibold ${
                                systemStatus.databaseBackend === 'supabase' &&
                                !systemStatus.supabase?.tableReady
                                  ? 'text-[#9E7E49]'
                                  : 'text-emerald-800'
                              }`}
                            >
                              {systemStatus.databaseFile}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between">
                            <dt className="text-[#4A443D]">SMTP Email Server</dt>
                            <dd
                              className={`text-xs font-semibold ${
                                systemStatus.smtpConfigured
                                  ? 'text-emerald-800'
                                  : 'text-[#9E7E49]'
                              }`}
                            >
                              {systemStatus.smtpConfigured
                                ? 'Configured'
                                : 'Not Configured (.env)'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between">
                            <dt className="text-[#4A443D]">Owner Alert Email</dt>
                            <dd
                              className={`text-xs font-semibold ${
                                systemStatus.ownerEmailConfigured
                                  ? 'text-emerald-800'
                                  : 'text-[#9E7E49]'
                              }`}
                            >
                              {systemStatus.ownerEmailConfigured
                                ? 'Configured'
                                : 'Set OWNER_EMAIL in .env'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between">
                            <dt className="text-[#4A443D]">WhatsApp Support</dt>
                            <dd
                              className={`text-xs font-semibold ${
                                systemStatus.whatsappConfigured
                                  ? 'text-emerald-800'
                                  : 'text-[#9E7E49]'
                              }`}
                            >
                              {systemStatus.whatsappConfigured
                                ? 'Active'
                                : 'Awaiting Number'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between">
                            <dt className="text-[#4A443D]">Store Address</dt>
                            <dd
                              className={`text-xs font-semibold ${
                                systemStatus.addressConfigured
                                  ? 'text-emerald-800'
                                  : 'text-[#9E7E49]'
                              }`}
                            >
                              {systemStatus.addressConfigured
                                ? 'Configured'
                                : 'Awaiting Address'}
                            </dd>
                          </div>
                        </dl>

                        {systemStatus.supabase && (
                          <div className="mt-5 border-t border-[#EFE9DF] pt-4 text-xs leading-relaxed text-[#4A443D]">
                            <p className="font-semibold uppercase tracking-wider text-[#111110]">
                              Supabase Connection
                            </p>
                            <p className="mt-1">{systemStatus.supabase.statusDetail}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 border border-[#E3DACB] bg-white p-7 md:p-9">
                  <h2 className="font-serif text-2xl font-medium text-[#111110]">
                    Store Contact &amp; Location Details
                  </h2>
                  <p className="mt-1 text-xs text-[#6E665C]">
                    Configure your real store address, phone, WhatsApp number, and map coordinates. Environment variables in <code className="bg-[#FAF8F5] px-1">.env</code> override saved values when present.
                  </p>

                  {settingsFeedback && (
                    <div
                      role="status"
                      className="mt-4 flex items-center gap-2 border border-[#C5A46D] bg-[#FAF8F5] px-4 py-3 text-xs text-[#111110]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#9E7E49]" />
                      <span>{settingsFeedback}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          Phone Number {envLocks.phone && '(Env Locked)'}
                        </label>
                        <input
                          type="text"
                          disabled={envLocks.phone}
                          value={settingsForm.phone}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                          placeholder="+91 ..."
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          WhatsApp Number (with country code){' '}
                          {envLocks.whatsappNumber && '(Env Locked)'}
                        </label>
                        <input
                          type="text"
                          disabled={envLocks.whatsappNumber}
                          value={settingsForm.whatsappNumber}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              whatsappNumber: e.target.value,
                            }))
                          }
                          placeholder="e.g. 919800000000"
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                        Business Email {envLocks.email && '(Env Locked)'}
                      </label>
                      <input
                        type="email"
                        disabled={envLocks.email}
                        value={settingsForm.email}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="contact@yourstore.com"
                        className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                        Our Store Address {envLocks.address && '(Env Locked)'}
                      </label>
                      <textarea
                        rows={2}
                        disabled={envLocks.address}
                        value={settingsForm.address}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        placeholder="Enter your actual store street address, city, and postal code"
                        className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          Latitude (optional) {envLocks.lat && '(Env Locked)'}
                        </label>
                        <input
                          type="text"
                          disabled={envLocks.lat}
                          value={settingsForm.lat}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              lat: e.target.value,
                            }))
                          }
                          placeholder="e.g. 28.6139"
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          Longitude (optional) {envLocks.lng && '(Env Locked)'}
                        </label>
                        <input
                          type="text"
                          disabled={envLocks.lng}
                          value={settingsForm.lng}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              lng: e.target.value,
                            }))
                          }
                          placeholder="e.g. 77.2090"
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                        Store Hours {envLocks.hours && '(Env Locked)'}
                      </label>
                      <input
                        type="text"
                        disabled={envLocks.hours}
                        value={settingsForm.hours}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            hours: e.target.value,
                          }))
                        }
                        placeholder="e.g. Tuesday – Sunday · 11:00 AM to 8:00 PM"
                        className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          Instagram Profile URL{' '}
                          {envLocks.instagramUrl && '(Env Locked)'}
                        </label>
                        <input
                          type="url"
                          disabled={envLocks.instagramUrl}
                          value={settingsForm.instagramUrl}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              instagramUrl: e.target.value,
                            }))
                          }
                          placeholder="https://www.instagram.com/yourstore"
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A443D]">
                          Facebook Page URL{' '}
                          {envLocks.facebookUrl && '(Env Locked)'}
                        </label>
                        <input
                          type="url"
                          disabled={envLocks.facebookUrl}
                          value={settingsForm.facebookUrl}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              facebookUrl: e.target.value,
                            }))
                          }
                          placeholder="https://www.facebook.com/yourstore"
                          className="mt-1.5 w-full border border-[#D8CEBE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF8F5] hover:bg-[#C5A46D] hover:text-[#111110] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {savingSettings ? 'Saving…' : 'Save Store Settings'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
