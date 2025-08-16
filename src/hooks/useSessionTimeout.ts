"use client";

import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { toast } from 'sonner';
import { logoutUser } from '@/lib/api-client';

interface UseSessionTimeoutOptions {
    enabled: boolean;
    timeoutMinutes?: number;
    warningMinutes?: number;
}

export function useSessionTimeout(options: UseSessionTimeoutOptions) {
    const { enabled, timeoutMinutes = 30, warningMinutes = 5 } = options;
    const { logout, refreshToken, isAuthenticated } = useAuthStore();
    const { addNotification } = useNotificationStore();

    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const warningRef = useRef<NodeJS.Timeout | null>(null);
    const lastActivityRef = useRef<number>(Date.now());
    const warningShownRef = useRef<boolean>(false);

    // Reset activity timer
    const resetActivityTimer = useCallback(() => {
        lastActivityRef.current = Date.now();
        warningShownRef.current = false;

        // Clear existing timers
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        if (warningRef.current) {
            clearTimeout(warningRef.current);
            warningRef.current = null;
        }

        if (!enabled || !isAuthenticated) return;

        console.log('=== SESSION TIMEOUT: Activity detected, timers reset ===');
        console.log('Timeout will trigger in:', timeoutMinutes, 'minutes');
        console.log('Warning will show in:', timeoutMinutes - warningMinutes, 'minutes');

        // Set warning timer
        const warningTimeMs = (timeoutMinutes - warningMinutes) * 60 * 1000;
        warningRef.current = setTimeout(() => {
            if (warningShownRef.current) return;
            warningShownRef.current = true;

            console.log('=== SESSION TIMEOUT: Warning triggered ===');

            toast.warning("⏰ Phiên sắp hết hạn", {
                description: `Phiên của bạn sẽ hết hạn sau ${warningMinutes} phút nữa`,
                duration: 10000,
                action: {
                    label: "Gia hạn",
                    onClick: () => {
                        resetActivityTimer();
                        toast.success("✅ Đã gia hạn phiên thành công");
                    }
                }
            });

            addNotification({
                title: "⏰ Cảnh báo hết hạn phiên",
                message: `Bạn sẽ bị đăng xuất tự động sau ${warningMinutes} phút nữa do không có hoạt động. Click vào đây để gia hạn phiên.`,
                type: "warning",
                icon: "⏰",
            });
        }, warningTimeMs);

        // Set logout timer
        const timeoutMs = timeoutMinutes * 60 * 1000;
        timeoutRef.current = setTimeout(async () => {
            console.log('=== SESSION TIMEOUT: Auto logout triggered ===');

            try {
                // Call logout API if refresh token exists
                if (refreshToken) {
                    await logoutUser(refreshToken);
                }
            } catch (error) {
                console.error('Error during auto logout:', error);
            } finally {
                // Force logout locally regardless of API result
                logout();

                toast.error("🔒 Phiên đã hết hạn", {
                    description: "Bạn đã bị đăng xuất do không hoạt động quá lâu",
                    duration: 8000
                });

                addNotification({
                    title: "🔒 Đăng xuất tự động",
                    message: `Phiên của bạn đã hết hạn sau ${timeoutMinutes} phút không hoạt động. Vui lòng đăng nhập lại để tiếp tục.`,
                    type: "error",
                    icon: "⏰",
                });

                // Redirect to login
                setTimeout(() => {
                    window.location.href = '/auth/login';
                }, 2000);
            }
        }, timeoutMs);

    }, [enabled, timeoutMinutes, warningMinutes, isAuthenticated, refreshToken, logout, addNotification]);

    // Activity event listeners
    useEffect(() => {
        if (!enabled || !isAuthenticated) {
            // Clear timers if disabled or not authenticated
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            if (warningRef.current) {
                clearTimeout(warningRef.current);
                warningRef.current = null;
            }
            return;
        }

        const activityEvents = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click',
            'keydown'
        ];

        const throttleDelay = 1000; // Only reset timer once per second
        let lastReset = 0;

        const handleActivity = () => {
            const now = Date.now();
            if (now - lastReset > throttleDelay) {
                lastReset = now;
                resetActivityTimer();
            }
        };

        // Add event listeners
        activityEvents.forEach(event => {
            document.addEventListener(event, handleActivity, true);
        });

        // Initialize timer
        resetActivityTimer();

        // Cleanup
        return () => {
            activityEvents.forEach(event => {
                document.removeEventListener(event, handleActivity, true);
            });

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (warningRef.current) {
                clearTimeout(warningRef.current);
            }
        };
    }, [enabled, isAuthenticated, resetActivityTimer]);

    // Provide manual extend function
    const extendSession = useCallback(() => {
        resetActivityTimer();
        toast.success("✅ Phiên đã được gia hạn", {
            description: "Bạn có thêm thời gian sử dụng"
        });
    }, [resetActivityTimer]);

    // Get remaining time
    const getRemainingTime = useCallback(() => {
        if (!enabled || !isAuthenticated) return null;

        const elapsed = Date.now() - lastActivityRef.current;
        const remaining = (timeoutMinutes * 60 * 1000) - elapsed;

        return Math.max(0, Math.floor(remaining / 1000)); // seconds
    }, [enabled, isAuthenticated, timeoutMinutes]);

    return {
        extendSession,
        getRemainingTime,
        isEnabled: enabled && isAuthenticated
    };
}
