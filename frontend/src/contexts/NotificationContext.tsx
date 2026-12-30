import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { NotificationItem } from '../types';
import { useAuth } from './AuthContext';

interface NotificationCounts {
  unread_count: number;
  read_count: number;
  total_count: number;
}

interface NotificationContextType {
  unreadCount: number;
  readCount: number;
  totalCount: number;
  recentNotifications: NotificationItem[];
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearHistory: () => Promise<void>;
  triggerDailyCheck: () => Promise<{ created: number; message: string }>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [counts, setCounts] = useState<NotificationCounts>({
    unread_count: 0,
    read_count: 0,
    total_count: 0,
  });
  const [recentNotifications, setRecentNotifications] = useState<NotificationItem[]>([]);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setCounts({ unread_count: 0, read_count: 0, total_count: 0 });
      setRecentNotifications([]);
      return;
    }
    try {
      const [countRes, listRes] = await Promise.all([
        apiRequest<NotificationCounts>('/notifications/unread-count'),
        apiRequest<NotificationItem[]>('/notifications?filter_type=all'),
      ]);
      setCounts(countRes);
      setRecentNotifications(listRes.slice(0, 6));
    } catch {
      // Keep previous state on transient network failure
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setCounts({ unread_count: 0, read_count: 0, total_count: 0 });
      setRecentNotifications([]);
      return;
    }
    refreshNotifications();
    const timer = window.setInterval(refreshNotifications, 60000);
    return () => window.clearInterval(timer);
  }, [user, refreshNotifications]);

  const markAsRead = useCallback(
    async (id: number) => {
      await apiRequest(`/notifications/${id}/read`, { method: 'PUT' });
      await refreshNotifications();
    },
    [refreshNotifications]
  );

  const markAllAsRead = useCallback(async () => {
    await apiRequest('/notifications/read-all', { method: 'PUT' });
    await refreshNotifications();
  }, [refreshNotifications]);

  const clearHistory = useCallback(async () => {
    await apiRequest('/notifications/clear', { method: 'DELETE' });
    await refreshNotifications();
  }, [refreshNotifications]);

  const triggerDailyCheck = useCallback(async () => {
    const res = await apiRequest<{ created: number; message: string; unread_count: number }>(
      '/notifications/trigger-daily',
      { method: 'POST' }
    );
    await refreshNotifications();
    return { created: res.created, message: res.message };
  }, [refreshNotifications]);

  return (
    <NotificationContext.Provider
      value={{
        unreadCount: counts.unread_count,
        readCount: counts.read_count,
        totalCount: counts.total_count,
        recentNotifications,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        clearHistory,
        triggerDailyCheck,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
};
