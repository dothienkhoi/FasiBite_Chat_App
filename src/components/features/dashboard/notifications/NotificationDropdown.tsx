// src/components/features/dashboard/notifications/NotificationDropdown.tsx

"use client";

import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { createPortal } from 'react-dom';
import { NotificationList } from './NotificationList';

export function NotificationDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const { unreadCount } = useNotifications(10);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    const handleNotificationClick = (notification: any) => {
        // Handle notification click - could navigate to related content
        console.log('Notification clicked:', notification);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            {/* Enhanced Notification Bell Button */}
            <Button
                ref={buttonRef}
                variant="ghost"
                size="icon"
                onClick={handleToggle}
                className="relative h-9 w-9 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-lg transition-all duration-200 hover:scale-105"
            >
                <div className={`relative ${unreadCount > 0 ? 'animate-pulse' : ''}`}>
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <div className="absolute -top-2 -right-2 flex items-center justify-center">
                            <div className="absolute inset-0 bg-red-500 rounded-full blur-sm opacity-50 animate-ping" />
                            <Badge
                                className="relative h-5 w-5 p-0 text-xs bg-gradient-to-r from-red-500 to-pink-500 text-white border-2 border-white dark:border-slate-900 font-bold shadow-lg"
                                variant="secondary"
                            >
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </Badge>
                        </div>
                    )}
                </div>
            </Button>

            {/* Enhanced Dropdown Menu */}
            {isOpen && mounted && buttonRef.current && createPortal(
                <div className="fixed inset-0 z-50" onClick={() => setIsOpen(false)}>
                    <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
                    <div
                        className="absolute top-16 right-4 z-50"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                            <NotificationList
                                variant="dropdown"
                                pageSize={10}
                                showLoadMore={false}
                                onNotificationClick={handleNotificationClick}
                            />
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}

