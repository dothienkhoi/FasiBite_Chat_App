// src/hooks/useNotifications.ts

import { useState, useEffect, useCallback } from 'react';
import { NotificationService, Notification, NotificationResponse } from '@/services/notificationService';

import { useAuthStore } from '@/store/authStore';

export interface UseNotificationsReturn {
    notifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    error: string | null;
    hasMore: boolean;
    currentPage: number;
    totalPages: number;
    totalRecords: number;

    // Actions
    fetchNotifications: (page?: number, pageSize?: number) => Promise<void>;
    markAsRead: (notificationId: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    refreshNotifications: () => Promise<void>;
    loadMore: () => Promise<void>;
}

export function useNotifications(pageSize: number = 20): UseNotificationsReturn {
    const { isAuthenticated, accessToken } = useAuthStore();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [totalRecords, setTotalRecords] = useState<number>(0);
    const [hasMore, setHasMore] = useState<boolean>(true);

    // Fetch notifications
    const fetchNotifications = useCallback(async (page: number = 1, size: number = pageSize) => {
        if (!isAuthenticated || !accessToken) {
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            const response: NotificationResponse = await NotificationService.getNotifications(page, size);

            if (response.success && response.data) {
                if (page === 1) {
                    // Reset to first page
                    setNotifications(response.data.items);
                } else {
                    // Append to existing notifications
                    setNotifications(prev => [...prev, ...response.data.items]);
                }

                setCurrentPage(response.data.pageNumber);
                setTotalPages(response.data.totalPages);
                setTotalRecords(response.data.totalRecords);
                setHasMore(response.data.pageNumber < response.data.totalPages);

                // Update unread count
                const unread = response.data.items.filter(n => !n.isRead).length;
                setUnreadCount(prev => page === 1 ? unread : prev + unread);
            } else {
                throw new Error(response.message || 'Failed to fetch notifications');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
            console.error('Error fetching notifications:', err);
        } finally {
            setIsLoading(false);
        }
    }, [pageSize, isAuthenticated, accessToken]);

    // Mark single notification as read
    const markAsRead = useCallback(async (notificationId: string) => {
        if (!isAuthenticated || !accessToken) {
            return;
        }

        try {
            const response = await NotificationService.markAsRead(notificationId);

            if (response.success) {
                // Update local state
                setNotifications(prev =>
                    prev.map(notification =>
                        notification.id === notificationId
                            ? { ...notification, isRead: true }
                            : notification
                    )
                );

                // Update unread count
                setUnreadCount(prev => Math.max(0, prev - 1));
            } else {
                throw new Error(response.message || 'Failed to mark notification as read');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
            console.error('Error marking notification as read:', err);
        }
    }, [isAuthenticated, accessToken]);

    // Mark all notifications as read
    const markAllAsRead = useCallback(async () => {
        if (!isAuthenticated || !accessToken) {
            return;
        }

        try {
            const response = await NotificationService.markAllAsRead();

            if (response.success) {
                // Update local state - mark all as read
                setNotifications(prev =>
                    prev.map(notification => ({ ...notification, isRead: true }))
                );

                // Reset unread count
                setUnreadCount(0);
            } else {
                throw new Error(response.message || 'Failed to mark all notifications as read');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
            console.error('Error marking all notifications as read:', err);
        }
    }, [isAuthenticated, accessToken]);

    // Refresh notifications (reset to first page)
    const refreshNotifications = useCallback(async () => {
        await fetchNotifications(1, pageSize);
    }, [fetchNotifications, pageSize]);

    // Load more notifications
    const loadMore = useCallback(async () => {
        if (hasMore && !isLoading) {
            await fetchNotifications(currentPage + 1, pageSize);
        }
    }, [hasMore, isLoading, currentPage, fetchNotifications, pageSize]);

    // Initial load
    useEffect(() => {
        // Only fetch notifications if user is authenticated
        if (isAuthenticated && accessToken) {
            fetchNotifications(1, pageSize);
        }

        // Real-time updates disabled
    }, [isAuthenticated, accessToken, fetchNotifications, pageSize]);

    return {
        notifications,
        unreadCount,
        isLoading,
        error,
        hasMore,
        currentPage,
        totalPages,
        totalRecords,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
        loadMore,
    };
}
