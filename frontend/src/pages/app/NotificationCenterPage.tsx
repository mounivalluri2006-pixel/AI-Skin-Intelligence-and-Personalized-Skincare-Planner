import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  Clock,
  Droplets,
  Sparkles,
  Moon,
  RefreshCw,
  Settings,
  CheckCheck,
  Trash2,
  Stethoscope,
  Users,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { NotificationItem } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

interface PreferencesState {
  morning_routine: boolean;
  evening_routine: boolean;
  hydration: boolean;
  sleep: boolean;
  product_replenishment: boolean;
  progress_check: boolean;
}

export const NotificationCenterPage: React.FC = () => {
  const { success, error } = useToast();
  const {
    unreadCount,
    readCount,
    totalCount,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    clearHistory,
    triggerDailyCheck,
  } = useNotifications();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'read'>('all');
  const [preferences, setPreferences] = useState<PreferencesState>({
    morning_routine: true,
    evening_routine: true,
    hydration: true,
    sleep: true,
    product_replenishment: true,
    progress_check: true,
  });
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<NotificationItem[]>(`/notifications?filter_type=${filterType}`);
      setNotifications(data);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [filterType, error]);

  const fetchPreferences = useCallback(async () => {
    try {
      const data = await apiRequest<PreferencesState>('/notifications/preferences');
      setPreferences(data);
    } catch {
      // Keep default state if unavailable
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const handleMarkRead = async (id: number) => {
    try {
      await markAsRead(id);
      await fetchNotifications();
      success('Notification marked as read.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      await fetchNotifications();
      success('All notifications marked as read.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not mark notifications as read.');
    }
  };

  const handleTriggerDaily = async () => {
    setIsRefreshing(true);
    try {
      const res = await triggerDailyCheck();
      await fetchNotifications();
      success(res.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not check daily notifications.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleConfirmClear = async () => {
    setIsClearing(true);
    try {
      await clearHistory();
      await fetchNotifications();
      await refreshNotifications();
      setConfirmClearOpen(false);
      success('Notification history cleared.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not clear notification history.');
    } finally {
      setIsClearing(false);
    }
  };

  const togglePref = async (key: keyof PreferencesState) => {
    const previous = preferences;
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    try {
      await apiRequest('/notifications/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      success('Notification preferences saved.');
    } catch (err: unknown) {
      setPreferences(previous);
      error(err instanceof Error ? err.message : 'Could not save preferences.');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'ROUTINE_MORNING':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      case 'ROUTINE_EVENING':
        return <Moon className="w-4 h-4 text-indigo-500" />;
      case 'HYDRATION':
        return <Droplets className="w-4 h-4 text-cyan-500" />;
      case 'CONSULTANT_DIGEST':
      case 'CONSULTANT_FOLLOWUP':
        return <Users className="w-4 h-4 text-rose-500" />;
      case 'DERM_REVIEW_QUEUE':
      case 'DERM_ADVISORY_DIGEST':
        return <Stethoscope className="w-4 h-4 text-blue-600" />;
      case 'ADMIN_DAILY_DIGEST':
      case 'ADMIN_AUDIT_SUMMARY':
        return <ShieldCheck className="w-4 h-4 text-purple-600" />;
      default:
        return <Bell className="w-4 h-4 text-sage-600" />;
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Daily Reminders &amp; Alerts • Asia/Kolkata (IST)
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Notification Center
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Role-specific daily updates, routine reminders, and clinical notifications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleTriggerDaily}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100 shadow-soft transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-sage-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Check Daily</span>
          </button>

          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-cream-300 text-xs font-semibold text-charcoal-800 hover:bg-cream-100 shadow-soft transition-all disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4 text-sage-600" />
            <span>Mark All as Read</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            disabled={totalCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-100 shadow-soft transition-all disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block">All Notifications</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">{totalCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-sage-200 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-sage-700 block">Unread Notifications</span>
          <span className="font-heading font-extrabold text-2xl text-rose-600">{unreadCount}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block">Read Notifications</span>
          <span className="font-heading font-extrabold text-2xl text-sage-700">{readCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Notifications Feed */}
        <div className="lg:col-span-8 space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 p-1 rounded-xl bg-white border border-cream-300 shadow-soft w-fit text-xs font-semibold">
            {[
              { id: 'all' as const, label: `All (${totalCount})` },
              { id: 'unread' as const, label: `Unread (${unreadCount})` },
              { id: 'read' as const, label: `Read (${readCount})` },
            ].map((ft) => (
              <button
                key={ft.id}
                type="button"
                onClick={() => setFilterType(ft.id)}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  filterType === ft.id ? 'bg-charcoal-900 text-white shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
                }`}
              >
                {ft.label}
              </button>
            ))}
          </div>

          {/* List */}
          {loading ? (
            <div className="p-10 rounded-2xl bg-white border border-cream-300 text-center text-xs text-charcoal-700/60">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-cream-300 text-center space-y-2">
              <Bell className="w-8 h-8 text-charcoal-700/25 mx-auto" />
              <p className="text-sm font-semibold text-charcoal-800">
                {filterType === 'unread'
                  ? 'You are all caught up!'
                  : filterType === 'read'
                  ? 'No read notifications yet.'
                  : 'No notifications in your history.'}
              </p>
              <p className="text-xs text-charcoal-700/60">
                Daily notifications are automatically scheduled in Asia/Kolkata timezone.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 rounded-2xl border shadow-soft transition-all flex flex-col sm:flex-row sm:items-start gap-4 ${
                    n.is_read
                      ? 'bg-white/80 border-cream-300 opacity-85'
                      : 'bg-white border-sage-200 ring-1 ring-sage-300/40'
                  }`}
                >
                  <div className="p-2.5 rounded-xl bg-cream-100 flex-shrink-0 w-fit">
                    {getNotificationIcon(n.notification_type)}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-heading font-semibold text-sm text-charcoal-900 flex items-center gap-2">
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />}
                        <span>{n.title}</span>
                      </h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          n.is_read ? 'bg-cream-200 text-charcoal-700' : 'bg-sage-100 text-sage-800'
                        }`}
                      >
                        {n.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-700/80 leading-relaxed">{n.message}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-charcoal-700/55 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{n.date || n.created_at}</span>
                      </span>
                      {n.time && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{n.time}</span>
                        </span>
                      )}
                      {n.target_role && (
                        <span className="px-1.5 py-0.5 rounded bg-cream-100 border border-cream-200 text-[9px] font-bold uppercase">
                          {n.target_role}
                        </span>
                      )}
                    </div>
                  </div>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="text-[11px] font-bold text-sage-700 hover:underline flex-shrink-0 self-start sm:mt-1"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Notification Preferences */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <Settings className="w-4 h-4 text-sage-600" />
            <h3 className="font-heading font-semibold text-base text-charcoal-900">
              Reminder Preferences
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            {([
              { key: 'morning_routine', label: 'Morning Routine / Daily Digest' },
              { key: 'evening_routine', label: 'Evening Routine Reminder' },
              { key: 'hydration', label: 'Hydration Intake Milestones' },
              { key: 'sleep', label: 'Restorative Sleep Tracking' },
              { key: 'product_replenishment', label: 'Product Replenishment Notice' },
              { key: 'progress_check', label: 'Daily Role & Progress Check' },
            ] as const).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between p-2.5 rounded-xl bg-cream-50/50 border border-cream-200 cursor-pointer"
              >
                <span className="font-semibold text-charcoal-800">{item.label}</span>
                <input
                  type="checkbox"
                  checked={preferences[item.key]}
                  onChange={() => togglePref(item.key)}
                  className="rounded border-cream-300 text-sage-600 focus:ring-sage-400 w-4 h-4"
                />
              </label>
            ))}
          </div>

          <p className="text-[11px] text-charcoal-700/60 leading-relaxed pt-2 border-t border-cream-200">
            Scheduler timezone: <strong>Asia/Kolkata (IST)</strong>. Duplicate daily alerts are automatically prevented.
          </p>
        </div>
      </div>

      {/* Clear History Confirmation Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/40 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-notif-title"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white border border-cream-300 shadow-card p-6 space-y-4">
            <h3 id="clear-notif-title" className="font-heading font-bold text-lg text-charcoal-900">
              Clear Notification History?
            </h3>
            <p className="text-xs text-charcoal-700/80 leading-relaxed">
              This will permanently remove all {totalCount} notification(s) from your history. Future daily notifications will continue to arrive as scheduled.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                disabled={isClearing}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-xs font-semibold text-charcoal-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                disabled={isClearing}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isClearing ? 'Clearing...' : 'Yes, Clear All'}
              </button>
            </div>
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
