import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  X,
  UserCheck,
  UserX,
  Stethoscope,
  BarChart3,
  ScanFace,
  Users,
  ShieldCheck,
  Bell,
  Activity,
  Plus,
  Pencil,
  KeyRound,
  Trash2,
  Send,
  RefreshCw,
  Search,
  LayoutDashboard,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getRoleBadgeClasses, getRoleLabel } from '../../utils/roles';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

type AdminTab = 'overview' | 'accounts' | 'notifications' | 'activity' | 'roles';

interface AccountRow {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role_name: 'USER' | 'CONSULTANT' | 'DERMATOLOGIST' | 'ADMIN';
  age_group?: string;
  gender?: string;
  is_active: boolean;
  assessment_count: number;
  notification_count: number;
  unread_notification_count: number;
  last_login: string;
  created_at: string;
  created_at_ist?: string;
}

interface RoleInfo {
  id: number;
  name: string;
  description: string;
  account_count: number;
  permissions: string[];
}

export const AdminDashboard: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<any | null>(null);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Notifications tab state
  const [allNotifs, setAllNotifs] = useState<any[]>([]);
  const [notifRoleFilter, setNotifRoleFilter] = useState<string>('ALL');
  const [notifReadFilter, setNotifReadFilter] = useState<string>('ALL');
  const [sendScope, setSendScope] = useState<'user' | 'role' | 'all'>('user');
  const [sendTargetUserId, setSendTargetUserId] = useState<string>('');
  const [sendTargetRole, setSendTargetRole] = useState<string>('USER');
  const [sendTitle, setSendTitle] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [isSendingNotif, setIsSendingNotif] = useState(false);
  const [isSendingDaily, setIsSendingDaily] = useState(false);

  // Activity tab state
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [activityActionFilter, setActivityActionFilter] = useState('');
  const [activityUserFilter, setActivityUserFilter] = useState('');
  const [consultants, setConsultants] = useState<any[]>([]);
  const [dermatologists, setDermatologists] = useState<any[]>([]);

  // Roles tab state
  const [roles, setRoles] = useState<RoleInfo[]>([]);
  const [editingRoleDesc, setEditingRoleDesc] = useState<Record<string, string>>({});

  // Modals
  const [selectedUserHistory, setSelectedUserHistory] = useState<any | null>(null);
  const [togglingUserId, setTogglingUserId] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    role_name: 'USER',
    age_group: '25-34',
    gender: 'Female',
    is_active: true,
  });
  const [editingAccount, setEditingAccount] = useState<AccountRow | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    username: '',
    email: '',
    role_name: 'USER',
    age_group: '25-34',
    gender: 'Female',
    is_active: true,
  });
  const [resetTarget, setResetTarget] = useState<AccountRow | null>(null);
  const [resetNewPwd, setResetNewPwd] = useState('');
  const [resetConfirmPwd, setResetConfirmPwd] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AccountRow | null>(null);
  const [modalBusy, setModalBusy] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await apiRequest<any>('/admin/analytics');
      setData(res);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load admin analytics.');
    }
  }, [error]);

  const fetchAccounts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'ALL') params.set('role', roleFilter);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      const res = await apiRequest<{ accounts: AccountRow[] }>(`/admin/accounts?${params.toString()}`);
      setAccounts(res.accounts);
      if (!sendTargetUserId && res.accounts.length > 0) {
        setSendTargetUserId(String(res.accounts[0].id));
      }
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load accounts.');
    }
  }, [roleFilter, statusFilter, searchQuery, sendTargetUserId, error]);

  const fetchAllNotifications = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (notifRoleFilter !== 'ALL') params.set('role', notifRoleFilter);
      if (notifReadFilter !== 'ALL') params.set('is_read', notifReadFilter);
      const res = await apiRequest<{ notifications: any[] }>(`/admin/notifications?${params.toString()}`);
      setAllNotifs(res.notifications);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load notifications.');
    }
  }, [notifRoleFilter, notifReadFilter, error]);

  const fetchActivityAndOversight = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (activityUserFilter) params.set('user_id', activityUserFilter);
      if (activityActionFilter.trim()) params.set('action', activityActionFilter.trim());
      const [logsRes, consRes, dermRes] = await Promise.all([
        apiRequest<{ logs: any[] }>(`/admin/activity?${params.toString()}`),
        apiRequest<{ consultants: any[] }>('/admin/consultants'),
        apiRequest<{ dermatologists: any[] }>('/admin/dermatologists'),
      ]);
      setActivityLogs(logsRes.logs);
      setConsultants(consRes.consultants);
      setDermatologists(dermRes.dermatologists);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load activity monitoring data.');
    }
  }, [activityUserFilter, activityActionFilter, error]);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await apiRequest<{ roles: RoleInfo[] }>('/admin/roles');
      setRoles(res.roles);
      const descMap: Record<string, string> = {};
      res.roles.forEach((r) => {
        descMap[r.name] = r.description;
      });
      setEditingRoleDesc(descMap);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load roles.');
    }
  }, [error]);

  useEffect(() => {
    fetchAnalytics();
    fetchAccounts();
  }, [fetchAnalytics, fetchAccounts]);

  useEffect(() => {
    if (activeTab === 'notifications') fetchAllNotifications();
    if (activeTab === 'activity') fetchActivityAndOversight();
    if (activeTab === 'roles') {
      fetchRoles();
      fetchAccounts();
    }
  }, [activeTab, fetchAllNotifications, fetchActivityAndOversight, fetchRoles, fetchAccounts]);

  const refreshAll = async () => {
    await Promise.all([
      fetchAnalytics(),
      fetchAccounts(),
      activeTab === 'notifications' ? fetchAllNotifications() : Promise.resolve(),
      activeTab === 'activity' ? fetchActivityAndOversight() : Promise.resolve(),
      activeTab === 'roles' ? fetchRoles() : Promise.resolve(),
    ]);
  };

  // ==================== HANDLERS ====================
  const handleToggleUserStatus = async (userId: number, currentActive: boolean) => {
    setTogglingUserId(userId);
    try {
      const res = await apiRequest<{ message: string }>(`/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !currentActive }),
      });
      success(res.message);
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not update account status.');
    } finally {
      setTogglingUserId(null);
    }
  };

  const handleViewUserHistory = async (userId: number) => {
    try {
      const res = await apiRequest<any>(`/admin/users/${userId}/assessments`);
      setSelectedUserHistory(res);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load assessment history.');
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createForm.password.length < 8) {
      error('Password must be at least 8 characters long.');
      return;
    }
    setModalBusy(true);
    try {
      const res = await apiRequest<{ message: string }>('/admin/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      success(res.message);
      setCreateOpen(false);
      setCreateForm({
        full_name: '',
        username: '',
        email: '',
        password: '',
        role_name: 'USER',
        age_group: '25-34',
        gender: 'Female',
        is_active: true,
      });
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to create account.');
    } finally {
      setModalBusy(false);
    }
  };

  const openEditModal = (acc: AccountRow) => {
    setEditingAccount(acc);
    setEditForm({
      full_name: acc.full_name,
      username: acc.username,
      email: acc.email,
      role_name: acc.role_name,
      age_group: acc.age_group || '25-34',
      gender: acc.gender || 'Female',
      is_active: acc.is_active,
    });
  };

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    setModalBusy(true);
    try {
      const res = await apiRequest<{ message: string }>(`/admin/accounts/${editingAccount.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      success(res.message);
      setEditingAccount(null);
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to update account.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleResetPasswordDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetNewPwd.length < 8) {
      error('New password must be at least 8 characters long.');
      return;
    }
    if (resetNewPwd !== resetConfirmPwd) {
      error('Passwords do not match.');
      return;
    }
    setModalBusy(true);
    try {
      const res = await apiRequest<{ message: string }>(`/admin/accounts/${resetTarget.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_password: resetNewPwd, confirm_password: resetConfirmPwd }),
      });
      success(res.message);
      setResetTarget(null);
      setResetNewPwd('');
      setResetConfirmPwd('');
      setGeneratedToken('');
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleGenerateResetToken = async () => {
    if (!resetTarget) return;
    setModalBusy(true);
    try {
      const res = await apiRequest<{ message: string; reset_token?: string }>(
        `/admin/accounts/${resetTarget.id}/reset-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ generate_token_only: true }),
        }
      );
      setGeneratedToken(res.reset_token || '');
      success(res.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not issue reset token.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    if (!deleteTarget) return;
    setModalBusy(true);
    try {
      const res = await apiRequest<{ message: string }>(`/admin/accounts/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      success(res.message);
      setDeleteTarget(null);
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to delete account.');
    } finally {
      setModalBusy(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sendTitle.trim() || !sendMessage.trim()) {
      error('Title and message are required.');
      return;
    }
    setIsSendingNotif(true);
    try {
      const res = await apiRequest<{ message: string }>('/admin/notifications/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_scope: sendScope,
          target_user_id: sendScope === 'user' ? Number(sendTargetUserId) : null,
          target_role: sendScope === 'role' ? sendTargetRole : null,
          title: sendTitle.trim(),
          message: sendMessage.trim(),
        }),
      });
      success(res.message);
      setSendTitle('');
      setSendMessage('');
      await fetchAllNotifications();
      await fetchAnalytics();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to send notification.');
    } finally {
      setIsSendingNotif(false);
    }
  };

  const handleTriggerDailyAll = async () => {
    setIsSendingDaily(true);
    try {
      const res = await apiRequest<{ message: string }>('/admin/notifications/send-daily-all', {
        method: 'POST',
      });
      success(res.message);
      await fetchAllNotifications();
      await fetchAnalytics();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not trigger daily notifications.');
    } finally {
      setIsSendingDaily(false);
    }
  };

  const handleAssignRole = async (userId: number, newRole: string) => {
    try {
      const res = await apiRequest<{ message: string }>(`/admin/accounts/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role_name: newRole }),
      });
      success(res.message);
      await refreshAll();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to change role.');
    }
  };

  const handleSaveRoleDesc = async (roleName: string) => {
    try {
      const res = await apiRequest<{ message: string }>(`/admin/roles/${roleName}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: editingRoleDesc[roleName] || '' }),
      });
      success(res.message);
      await fetchRoles();
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to update role.');
    }
  };

  const productChartData = (data?.charts?.product_recommendations || []).map((p: any) => ({
    ...p,
    shortName: p.name?.length > 20 ? `${p.name.slice(0, 18)}…` : p.name,
  }));

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'accounts', label: 'Account Management', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'notifications', label: 'Notification Management', icon: <Bell className="w-3.5 h-3.5" /> },
    { id: 'activity', label: 'Activity Monitoring', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'roles', label: 'Role Management', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Header + Quick Jump to All Dashboards */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">
              Full Administrative Control
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 uppercase">
              {currentUser?.full_name || 'Admin'} • Super Admin
            </span>
          </div>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Admin Command Center
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Manage Users, Consultants, Dermatologists, and Admins — accounts, notifications, roles, and activity logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-cream-300 hover:bg-cream-100 text-charcoal-800 shadow-soft"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-sage-600" />
            <span>User Dashboard</span>
          </Link>
          <Link
            to="/consultant"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-cream-300 hover:bg-cream-100 text-charcoal-800 shadow-soft"
          >
            <Users className="w-3.5 h-3.5 text-rose-500" />
            <span>Consultant Dashboard</span>
          </Link>
          <Link
            to="/dermatologist"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-cream-300 hover:bg-cream-100 text-charcoal-800 shadow-soft"
          >
            <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
            <span>Dermatologist Dashboard</span>
          </Link>
        </div>
      </div>

      {/* Required KPI Cards: Total Users, Total Consultants, Total Dermatologists, Total Accounts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-sage-700 block mb-1">Total Users</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.metrics?.total_user_role ?? 0}
          </span>
          <span className="text-[11px] text-charcoal-700/60 block mt-1">
            {data?.metrics?.total_assessments ?? 0} assessments logged
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-rose-600 block mb-1">Total Consultants</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.metrics?.total_consultants ?? 0}
          </span>
          <span className="text-[11px] text-charcoal-700/60 block mt-1">Esthetician accounts</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-blue-700 block mb-1">Total Dermatologists</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.metrics?.total_dermatologists ?? 0}
          </span>
          <span className="text-[11px] text-charcoal-700/60 block mt-1">Physician review accounts</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-purple-700 block mb-1">Total Accounts</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.metrics?.total_accounts ?? 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> {data?.metrics?.active_users ?? 0} Active • {data?.metrics?.inactive_users ?? 0} Disabled
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-cream-300 shadow-soft w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-charcoal-900 text-white shadow-soft'
                : 'text-charcoal-700 hover:bg-cream-100 hover:text-charcoal-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: OVERVIEW ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
              <h3 className="font-heading font-semibold text-lg text-charcoal-900 mb-1">
                Platform Growth &amp; Assessments Processed
              </h3>
              <p className="text-xs text-charcoal-700/60 mb-6">Cumulative registered accounts vs saved skin assessments</p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.charts?.user_growth || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                    <XAxis dataKey="month" stroke="#888888" fontSize={11} />
                    <YAxis stroke="#888888" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E5E7EB',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="assessments" stroke="#8FA89B" fill="#8FA89B" fillOpacity={0.3} name="Assessments" />
                    <Area type="monotone" dataKey="users" stroke="#2D312E" fill="#2D312E" fillOpacity={0.1} name="Users" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
              <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-1">
                Detected Condition Distribution
              </h3>
              <p className="text-xs text-charcoal-700/60 mb-4">From saved user skin assessments</p>

              <div className="space-y-3 text-xs">
                {data?.charts?.top_concerns?.length ? (
                  data.charts.top_concerns.map((c: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-cream-50">
                      <span className="font-semibold text-charcoal-800 truncate">{c.concern}</span>
                      <span className="font-bold text-sage-700 flex-shrink-0">
                        {c.count} ({c.percentage}%)
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-charcoal-700/50 text-xs">No assessment data recorded yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-5">
            <div className="pb-3 border-b border-cream-200">
              <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-sage-600" />
                <span>Platform-Wide Product Consensus (INR)</span>
              </span>
              <h3 className="font-heading font-semibold text-lg text-charcoal-900 mt-0.5">
                Product Recommendation Analytics
              </h3>
            </div>

            {productChartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={productChartData} margin={{ top: 10, right: 20, left: 0, bottom: 50 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                    <XAxis dataKey="shortName" fontSize={10} angle={-20} textAnchor="end" interval={0} height={60} />
                    <YAxis allowDecimals={false} fontSize={11} />
                    <Tooltip
                      formatter={(value: any, _name: any, props: any) => [
                        `${value} recommendations (Est. ₹${Math.round(props?.payload?.estimated_price || 0).toLocaleString('en-IN')})`,
                        props?.payload?.name,
                      ]}
                    />
                    <Bar dataKey="recommendation_count" fill="#8FA89B" radius={[8, 8, 0, 0]} name="Recommendations" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-charcoal-700/60 py-4">
                Product recommendation statistics will populate automatically as assessments are analyzed.
              </p>
            )}
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
              <Stethoscope className="w-4 h-4 text-sage-600" />
              <h3 className="font-heading font-semibold text-lg text-charcoal-900">
                10 Virtual AI Dermatologist Profiles
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {data?.virtual_dermatologists?.map((doc: any) => (
                <div key={doc.id} className="p-3.5 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <img src={doc.avatar_url} alt={doc.name} className="w-9 h-9 rounded-xl object-cover border border-cream-300" />
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-xs text-charcoal-900 truncate">{doc.name}</p>
                      <p className="text-[10px] text-sage-700 font-semibold truncate">{doc.specialization}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-charcoal-700/70">
                    Opinions Issued: <strong>{doc.recommendations_issued}</strong>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cream-200">
              <div className="flex items-center gap-2">
                <ScanFace className="w-4 h-4 text-sage-600" />
                <h3 className="font-heading font-semibold text-base text-charcoal-900">
                  Recent Skin Assessments Monitor (Read-Only)
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-cream-100 text-charcoal-700">
                Immutable Audit View
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px] text-xs">
                <thead>
                  <tr className="border-b border-cream-200 text-charcoal-700/50 uppercase">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Skin Type</th>
                    <th className="py-2.5 px-3">Condition</th>
                    <th className="py-2.5 px-3">Confidence</th>
                    <th className="py-2.5 px-3">Severity</th>
                    <th className="py-2.5 px-3">Score</th>
                    <th className="py-2.5 px-3">Date (IST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-charcoal-800">
                  {data?.recent_assessments?.map((a: any) => (
                    <tr key={a.id}>
                      <td className="py-2.5 px-3 font-semibold">{a.user_name}</td>
                      <td className="py-2.5 px-3">{a.detected_skin_type}</td>
                      <td className="py-2.5 px-3">{a.predicted_condition}</td>
                      <td className="py-2.5 px-3">{Math.round(a.confidence * 100)}%</td>
                      <td className="py-2.5 px-3 font-semibold">{a.severity_level}</td>
                      <td className="py-2.5 px-3 font-bold text-sage-700">{a.overall_health_score}</td>
                      <td className="py-2.5 px-3 text-charcoal-700/60">{a.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: ACCOUNT MANAGEMENT ==================== */}
      {activeTab === 'accounts' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading font-bold text-xl text-charcoal-900">Account Management</h2>
              <p className="text-xs text-charcoal-700/60">
                Create, edit, activate/deactivate, reset passwords, or delete any account. Passwords are never displayed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-soft self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, username, email, or role..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs focus:outline-none focus:ring-2 focus:ring-sage-400"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold"
            >
              <option value="ALL">All Roles</option>
              <option value="USER">Users</option>
              <option value="CONSULTANT">Consultants</option>
              <option value="DERMATOLOGIST">Dermatologists</option>
              <option value="ADMIN">Admins</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold"
            >
              <option value="ALL">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Disabled</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[960px] text-xs">
              <thead>
                <tr className="border-b border-cream-200 text-charcoal-700/50 uppercase">
                  <th className="py-3 px-2">Display Name</th>
                  <th className="py-3 px-2">Username</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Unread Notifs</th>
                  <th className="py-3 px-2">Last Login (IST)</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100 text-charcoal-800">
                {accounts.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id}>
                      <td className="py-3 px-2 font-semibold">{u.full_name}</td>
                      <td className="py-3 px-2 font-mono text-[11px]">{u.username}</td>
                      <td className="py-3 px-2 text-charcoal-700/75">{u.email}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${getRoleBadgeClasses(u.role_name)}`}>
                          {getRoleLabel(u.role_name)}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <span className={`font-semibold ${u.is_active ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {u.is_active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-semibold">{u.unread_notification_count}</td>
                      <td className="py-3 px-2 text-[11px] text-charcoal-700/60">{u.last_login}</td>
                      <td className="py-3 px-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 text-charcoal-800"
                            title="Edit account"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setResetNewPwd('');
                              setResetConfirmPwd('');
                              setGeneratedToken('');
                            }}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700"
                            title="Reset password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewUserHistory(u.id)}
                            className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 text-charcoal-800"
                            title="Assessment history"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={togglingUserId === u.id || (isSelf && u.is_active)}
                            onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                            className={`p-1.5 rounded-lg disabled:opacity-40 ${
                              u.is_active
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                            }`}
                            title={u.is_active ? 'Deactivate account' : 'Activate account'}
                          >
                            {u.is_active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(u)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 disabled:opacity-40"
                            title={isSelf ? 'Cannot delete own active account' : 'Delete account'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: NOTIFICATION MANAGEMENT ==================== */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSendNotification} className="lg:col-span-5 p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-cream-200">
                <h2 className="font-heading font-bold text-lg text-charcoal-900">Send Notification</h2>
                <button
                  type="button"
                  disabled={isSendingDaily}
                  onClick={handleTriggerDailyAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sage-100 hover:bg-sage-200 text-sage-900 text-[11px] font-bold disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSendingDaily ? 'animate-spin' : ''}`} />
                  <span>Send Daily to All</span>
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Recipient Scope</label>
                  <select
                    value={sendScope}
                    onChange={(e) => setSendScope(e.target.value as 'user' | 'role' | 'all')}
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="user">Individual Account</option>
                    <option value="role">All Active Accounts in Role</option>
                    <option value="all">All Active Accounts</option>
                  </select>
                </div>

                {sendScope === 'user' && (
                  <div>
                    <label className="block font-semibold text-charcoal-800 mb-1">Recipient Account</label>
                    <select
                      value={sendTargetUserId}
                      onChange={(e) => setSendTargetUserId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50"
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.full_name} ({a.role_name}) — {a.email}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {sendScope === 'role' && (
                  <div>
                    <label className="block font-semibold text-charcoal-800 mb-1">Target Role</label>
                    <select
                      value={sendTargetRole}
                      onChange={(e) => setSendTargetRole(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50"
                    >
                      <option value="USER">USER</option>
                      <option value="CONSULTANT">CONSULTANT</option>
                      <option value="DERMATOLOGIST">DERMATOLOGIST</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={sendTitle}
                    onChange={(e) => setSendTitle(e.target.value)}
                    placeholder="e.g. Scheduled Barrier Check-In"
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Message</label>
                  <textarea
                    rows={3}
                    required
                    value={sendMessage}
                    onChange={(e) => setSendMessage(e.target.value)}
                    placeholder="Write the notification message..."
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingNotif}
                  className="w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 font-semibold hover:bg-charcoal-800 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingNotif ? 'Sending...' : 'Send Notification'}</span>
                </button>
              </div>
            </form>

            <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cream-200">
                <h2 className="font-heading font-bold text-lg text-charcoal-900">
                  All Notifications Across Accounts ({allNotifs.length})
                </h2>
                <div className="flex gap-2 text-xs">
                  <select
                    value={notifRoleFilter}
                    onChange={(e) => setNotifRoleFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-cream-300 bg-cream-50 font-semibold"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="USER">USER</option>
                    <option value="CONSULTANT">CONSULTANT</option>
                    <option value="DERMATOLOGIST">DERMATOLOGIST</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <select
                    value={notifReadFilter}
                    onChange={(e) => setNotifReadFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-cream-300 bg-cream-50 font-semibold"
                  >
                    <option value="ALL">All Status</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {allNotifs.length === 0 ? (
                  <p className="text-xs text-charcoal-700/60 py-8 text-center">No notifications match the selected filters.</p>
                ) : (
                  allNotifs.map((n) => (
                    <div key={n.id} className="p-3.5 rounded-2xl bg-cream-50/60 border border-cream-200 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-charcoal-900">{n.title}</span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${n.is_read ? 'bg-cream-200 text-charcoal-700' : 'bg-rose-100 text-rose-700'}`}>
                          {n.is_read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal-700/80">{n.message}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-charcoal-700/55 pt-1">
                        <span>
                          Recipient: <strong>{n.recipient_name}</strong> ({n.recipient_role})
                        </span>
                        <span>{n.created_at}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: ACTIVITY MONITORING ==================== */}
      {activeTab === 'activity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Consultant Oversight */}
            <div className="p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-cream-200">
                <h3 className="font-heading font-bold text-base text-charcoal-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-rose-500" />
                  <span>Consultant Details &amp; Activity ({consultants.length})</span>
                </h3>
                <Link to="/consultant" className="text-[11px] font-bold text-sage-700 hover:underline">
                  Open Portal →
                </Link>
              </div>
              {consultants.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal-900">{c.full_name} ({c.username})</span>
                    <span className="text-[10px] font-semibold text-charcoal-700/60">Clients: {c.client_count}</span>
                  </div>
                  <p className="text-[11px] text-charcoal-700/70">{c.email} • Last Login: {c.last_login}</p>
                  {c.clients?.length > 0 && (
                    <div className="pt-1 text-[11px] text-charcoal-700/80">
                      Assigned: {c.clients.map((lk: any) => lk.client_name).join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Dermatologist Oversight */}
            <div className="p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-cream-200">
                <h3 className="font-heading font-bold text-base text-charcoal-900 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                  <span>Dermatologist Details &amp; Activity ({dermatologists.length})</span>
                </h3>
                <Link to="/dermatologist" className="text-[11px] font-bold text-sage-700 hover:underline">
                  Open Portal →
                </Link>
              </div>
              {dermatologists.map((d) => (
                <div key={d.id} className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal-900">{d.full_name} ({d.username})</span>
                    <span className="text-[10px] font-semibold text-charcoal-700/60">Patients: {d.patient_count}</span>
                  </div>
                  <p className="text-[11px] text-charcoal-700/70">{d.email} • Last Login: {d.last_login}</p>
                  {d.patients?.length > 0 && (
                    <div className="pt-1 text-[11px] text-charcoal-700/80">
                      Cases: {d.patients.map((lk: any) => `${lk.patient_name} (${lk.review_status})`).join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Activity & Login History Table */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-cream-200">
              <h3 className="font-heading font-bold text-lg text-charcoal-900">
                Account Activity &amp; Login History
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                <select
                  value={activityUserFilter}
                  onChange={(e) => setActivityUserFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="">All Accounts</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.full_name} ({a.role_name})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={activityActionFilter}
                  onChange={(e) => setActivityActionFilter(e.target.value)}
                  placeholder="Filter action (e.g. LOGIN)"
                  className="px-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50"
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-left border-collapse min-w-[760px] text-xs">
                <thead>
                  <tr className="border-b border-cream-200 text-charcoal-700/50 uppercase">
                    <th className="py-2.5 px-3">Account</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Details</th>
                    <th className="py-2.5 px-3">Timestamp (IST)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-charcoal-800">
                  {activityLogs.map((lg) => (
                    <tr key={lg.id}>
                      <td className="py-2.5 px-3 font-semibold">{lg.user_name}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${getRoleBadgeClasses(lg.user_role)}`}>
                          {lg.user_role}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] font-semibold">{lg.action}</td>
                      <td className="py-2.5 px-3 text-charcoal-700/70">{lg.details}</td>
                      <td className="py-2.5 px-3 text-charcoal-700/55 whitespace-nowrap">{lg.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: ROLE MANAGEMENT ==================== */}
      {activeTab === 'roles' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((r) => (
              <div key={r.id} className="p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 rounded-lg border text-xs font-bold uppercase ${getRoleBadgeClasses(r.name)}`}>
                    {r.name}
                  </span>
                  <span className="text-xs font-semibold text-charcoal-700/70">
                    {r.account_count} account(s)
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingRoleDesc[r.name] ?? r.description}
                    onChange={(e) => setEditingRoleDesc((prev) => ({ ...prev, [r.name]: e.target.value }))}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveRoleDesc(r.name)}
                    className="px-3 py-1.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800"
                  >
                    Save
                  </button>
                </div>

                <ul className="space-y-1.5 text-xs text-charcoal-700/85 pt-2 border-t border-cream-200">
                  {r.permissions.map((perm, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 flex-shrink-0 mt-0.5" />
                      <span>{perm}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
            <h3 className="font-heading font-bold text-lg text-charcoal-900">Assign Account Roles</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px] text-xs">
                <thead>
                  <tr className="border-b border-cream-200 text-charcoal-700/50 uppercase">
                    <th className="py-2.5 px-3">Display Name</th>
                    <th className="py-2.5 px-3">Username</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Assigned Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100 text-charcoal-800">
                  {accounts.map((u) => {
                    const isSelf = currentUser?.id === u.id;
                    return (
                      <tr key={u.id}>
                        <td className="py-2.5 px-3 font-semibold">{u.full_name}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">{u.username}</td>
                        <td className="py-2.5 px-3 text-charcoal-700/70">{u.email}</td>
                        <td className="py-2.5 px-3">
                          <select
                            disabled={isSelf}
                            value={u.role_name}
                            onChange={(e) => handleAssignRole(u.id, e.target.value)}
                            className="px-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold disabled:opacity-50"
                          >
                            <option value="USER">USER</option>
                            <option value="CONSULTANT">CONSULTANT</option>
                            <option value="DERMATOLOGIST">DERMATOLOGIST</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      {/* Create Account Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreateAccount} className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cream-200">
              <h3 className="font-heading font-bold text-lg text-charcoal-900">Create New Account</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="p-1.5 rounded-full bg-cream-100 hover:bg-cream-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Display Name</label>
                <input required value={createForm.full_name} onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Username</label>
                <input required value={createForm.username} onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-semibold mb-1">Email</label>
              <input type="email" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Password (min 8 chars)</label>
                <input type="password" required minLength={8} value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Role</label>
                <select value={createForm.role_name} onChange={(e) => setCreateForm({ ...createForm, role_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 font-semibold">
                  <option value="USER">USER</option>
                  <option value="CONSULTANT">CONSULTANT</option>
                  <option value="DERMATOLOGIST">DERMATOLOGIST</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl bg-cream-100 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={modalBusy} className="px-4 py-2 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold disabled:opacity-50">
                {modalBusy ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Account Modal */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleUpdateAccount} className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cream-200">
              <h3 className="font-heading font-bold text-lg text-charcoal-900">Edit Account — {editingAccount.full_name}</h3>
              <button type="button" onClick={() => setEditingAccount(null)} className="p-1.5 rounded-full bg-cream-100 hover:bg-cream-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Display Name</label>
                <input required value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Username</label>
                <input required value={editForm.username} onChange={(e) => setEditForm({ ...editForm, username: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-semibold mb-1">Email</label>
              <input type="email" required value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Role</label>
                <select
                  disabled={editingAccount.id === currentUser?.id}
                  value={editForm.role_name}
                  onChange={(e) => setEditForm({ ...editForm, role_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 font-semibold disabled:opacity-50"
                >
                  <option value="USER">USER</option>
                  <option value="CONSULTANT">CONSULTANT</option>
                  <option value="DERMATOLOGIST">DERMATOLOGIST</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Age Group</label>
                <select value={editForm.age_group} onChange={(e) => setEditForm({ ...editForm, age_group: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50">
                  <option value="18-24">18-24</option>
                  <option value="25-34">25-34</option>
                  <option value="35-44">35-44</option>
                  <option value="45-54">45-54</option>
                  <option value="55+">55+</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingAccount(null)} className="px-4 py-2 rounded-xl bg-cream-100 text-xs font-semibold">Cancel</button>
              <button type="submit" disabled={modalBusy} className="px-4 py-2 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold disabled:opacity-50">
                {modalBusy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cream-200">
              <h3 className="font-heading font-bold text-lg text-charcoal-900">Reset Password — {resetTarget.full_name}</h3>
              <button type="button" onClick={() => setResetTarget(null)} className="p-1.5 rounded-full bg-cream-100 hover:bg-cream-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleResetPasswordDirect} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Set New Password (min 8 chars)</label>
                <input type="password" required minLength={8} value={resetNewPwd} onChange={(e) => setResetNewPwd(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Confirm New Password</label>
                <input type="password" required minLength={8} value={resetConfirmPwd} onChange={(e) => setResetConfirmPwd(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50" />
              </div>
              <button type="submit" disabled={modalBusy} className="w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 font-semibold disabled:opacity-50">
                {modalBusy ? 'Resetting...' : 'Reset Password & Revoke Sessions'}
              </button>
            </form>

            <div className="pt-3 border-t border-cream-200 space-y-2 text-xs">
              <button
                type="button"
                disabled={modalBusy}
                onClick={handleGenerateResetToken}
                className="w-full py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-charcoal-900 font-semibold"
              >
                Or Generate One-Time Reset Token
              </button>
              {generatedToken && (
                <div className="p-2.5 rounded-xl bg-sage-50 border border-sage-200 break-all font-mono text-[11px] text-sage-900">
                  {generatedToken}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-rose-900">Delete Account?</h3>
            <p className="text-xs text-charcoal-700/80 leading-relaxed">
              Permanently delete <strong>{deleteTarget.full_name}</strong> ({deleteTarget.email}, {deleteTarget.role_name}) and all associated records? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={modalBusy} className="px-4 py-2 rounded-xl bg-cream-100 text-xs font-semibold">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDeleteAccount} disabled={modalBusy} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-50">
                {modalBusy ? 'Deleting...' : 'Yes, Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Read-Only User Assessment History Modal */}
      {selectedUserHistory && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <div>
                <h4 className="font-heading font-bold text-lg text-charcoal-900">
                  {selectedUserHistory.user?.full_name} — Assessment History (Read-Only)
                </h4>
                <p className="text-xs text-charcoal-700/60">{selectedUserHistory.user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserHistory(null)}
                className="p-1.5 rounded-full bg-cream-100 hover:bg-cream-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedUserHistory.assessments?.length ? (
              <div className="space-y-2.5 text-xs">
                {selectedUserHistory.assessments.map((item: any) => (
                  <div key={item.id} className="p-3 rounded-xl bg-cream-50 border border-cream-200 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-charcoal-900">{item.predicted_condition}</p>
                      <p className="text-[11px] text-charcoal-700/70">
                        {item.created_at} • {item.detected_skin_type} • Confidence {Math.round(item.confidence * 100)}% • {item.severity_level} Severity
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-cream-300 font-bold text-sage-800">
                      {item.overall_health_score}/100
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-charcoal-700/60 py-6 text-center">No skin assessments recorded for this user yet.</p>
            )}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
