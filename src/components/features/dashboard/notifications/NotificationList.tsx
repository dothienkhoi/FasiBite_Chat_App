// src/components/features/dashboard/notifications/NotificationList.tsx

"use client";

import { Bell, Check, CheckCheck, RefreshCw, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications } from '@/hooks/useNotifications';
import { useInvitations } from '@/hooks/useInvitations';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useEffect } from 'react';

export interface NotificationListProps {
    pageSize?: number;
    variant?: 'dropdown' | 'page';
    showSearch?: boolean;
    showFilter?: boolean;
    showStats?: boolean;
    showLoadMore?: boolean;
    className?: string;
    onNotificationClick?: (notification: any) => void;
    searchQuery?: string;
    filterType?: 'all' | 'unread' | 'read';
}

export function NotificationList({
    pageSize = 20,
    variant = 'page',
    showSearch = false,
    showFilter = false,
    showStats = false,
    showLoadMore = true,
    className = '',
    onNotificationClick,
    searchQuery = '',
    filterType = 'all'
}: NotificationListProps) {
    const {
        notifications,
        unreadCount,
        isLoading,
        error,
        hasMore,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
        loadMore
    } = useNotifications(pageSize);

    const {
        invitations,
        isLoading: invitationsLoading,
        acceptInvitation,
        declineInvitation,
        fetchInvitations
    } = useInvitations();

    // Fetch invitations on mount
    useEffect(() => {
        fetchInvitations();
    }, [fetchInvitations]);

    const handleMarkAsRead = async (notificationId: string) => {
        await markAsRead(notificationId);
    };

    const handleMarkAllAsRead = async () => {
        await markAllAsRead();
    };

    const handleRefresh = async () => {
        await refreshNotifications();
    };

    const handleLoadMore = async () => {
        await loadMore();
    };

    const formatDate = (dateString: string) => {
        try {
            return formatDistanceToNow(new Date(dateString), {
                addSuffix: true,
                locale: vi
            });
        } catch {
            return 'Vừa xong';
        }
    };

    const getNotificationIcon = (type: number) => {
        switch (type) {
            case 1: return '📝'; // Post
            case 2: return '💬'; // Comment
            case 3: return '👥'; // Group
            case 4: return '👤'; // Profile
            case 99: return '🔔'; // General
            default: return '📢';
        }
    };

    const getNotificationTypeLabel = (type: number) => {
        switch (type) {
            case 1: return 'Bài viết';
            case 2: return 'Bình luận';
            case 3: return 'Nhóm';
            case 4: return 'Hồ sơ';
            case 99: return 'Chung';
            default: return 'Khác';
        }
    };

    const isDropdown = variant === 'dropdown';

    // Filter notifications based on search and filter
    const filteredNotifications = notifications.filter(notification => {
        const matchesSearch = searchQuery
            ? notification.contentPreview.toLowerCase().includes(searchQuery.toLowerCase())
            : true;
        const matchesFilter = filterType === 'all' ||
            (filterType === 'unread' && !notification.isRead) ||
            (filterType === 'read' && notification.isRead);

        return matchesSearch && matchesFilter;
    });

    return (
        <div className={`${className} ${isDropdown ? 'w-80' : 'w-full'}`}>
            {/* Header Actions */}
            <div className={`flex items-center justify-between ${isDropdown ? 'p-3 border-b' : 'mb-6'}`}>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size={isDropdown ? "sm" : "default"}
                        onClick={handleRefresh}
                        disabled={isLoading}
                        className="flex items-center gap-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        {!isDropdown && 'Làm mới'}
                    </Button>
                    {unreadCount > 0 && (
                        <Button
                            onClick={handleMarkAllAsRead}
                            size={isDropdown ? "sm" : "default"}
                            className="flex items-center gap-2"
                        >
                            <CheckCheck className="h-4 w-4" />
                            {!isDropdown && 'Đánh dấu tất cả đã đọc'}
                        </Button>
                    )}
                </div>
                {isDropdown && (
                    <div className="text-sm text-muted-foreground">
                        {unreadCount} chưa đọc
                    </div>
                )}
            </div>

            {/* Stats (Page only) */}
            {showStats && !isDropdown && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-lg p-4 shadow-lg">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg blur-sm" />
                                <div className="relative w-10 h-10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg flex items-center justify-center">
                                    <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Tổng thông báo</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{notifications.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-lg p-4 shadow-lg">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-pink-500/20 rounded-lg blur-sm" />
                                <div className="relative w-10 h-10 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-lg flex items-center justify-center">
                                    <Bell className="h-5 w-5 text-red-600 dark:text-red-400" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Chưa đọc</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{unreadCount}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 rounded-lg p-4 shadow-lg">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg blur-sm" />
                                <div className="relative w-10 h-10 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg flex items-center justify-center">
                                    <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">Đã đọc</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{notifications.length - unreadCount}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Display */}
            {error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                    <p className="text-red-800 dark:text-red-200 text-sm">
                        <strong>Lỗi:</strong> {error}
                    </p>
                </div>
            )}

            {/* Loading State */}
            {isLoading && notifications.length === 0 && (
                <div className="text-center py-8">
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-500" />
                    <p className="text-sm text-gray-600">Đang tải thông báo...</p>
                </div>
            )}

            {/* Notifications List */}
            {!isLoading && notifications.length > 0 && (
                <ScrollArea className={isDropdown ? "max-h-[400px]" : "max-h-[600px]"}>
                    <div className={`space-y-3 ${isDropdown ? "p-3" : "p-4"}`}>
                        {filteredNotifications.map((notification) => (
                            <NotificationItem
                                key={notification.id}
                                notification={notification}
                                onMarkAsRead={handleMarkAsRead}
                                formatDate={formatDate}
                                getNotificationIcon={getNotificationIcon}
                                getNotificationTypeLabel={getNotificationTypeLabel}
                                variant={variant}
                                onClick={onNotificationClick}
                                invitations={invitations}
                                onAcceptInvitation={acceptInvitation}
                                onDeclineInvitation={declineInvitation}
                                isInvitationsLoading={invitationsLoading}
                                onRefreshNotifications={handleRefresh}
                            />
                        ))}

                        {/* Load More */}
                        {showLoadMore && hasMore && (
                            <div className="pt-4">
                                <Button
                                    variant="outline"
                                    onClick={handleLoadMore}
                                    disabled={isLoading}
                                    className="w-full"
                                    size={isDropdown ? "sm" : "default"}
                                >
                                    {isLoading ? (
                                        <>
                                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                            Đang tải...
                                        </>
                                    ) : (
                                        'Tải thêm thông báo'
                                    )}
                                </Button>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            )}

            {/* Empty State */}
            {!isLoading && filteredNotifications.length === 0 && (
                <div className="text-center py-8">
                    <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600">
                        {searchQuery || filterType !== 'all'
                            ? 'Không tìm thấy thông báo nào'
                            : 'Không có thông báo nào'
                        }
                    </p>
                    {searchQuery || filterType !== 'all' && (
                        <p className="text-sm text-gray-500 mt-1">
                            Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

interface NotificationItemProps {
    notification: any;
    onMarkAsRead: (id: string) => Promise<void>;
    formatDate: (date: string) => string;
    getNotificationIcon: (type: number) => string;
    getNotificationTypeLabel: (type: number) => string;
    variant: 'dropdown' | 'page';
    onClick?: (notification: any) => void;
    invitations?: any[];
    onAcceptInvitation?: (invitationId: number) => Promise<any>;
    onDeclineInvitation?: (invitationId: number) => Promise<any>;
    isInvitationsLoading?: boolean;
    onRefreshNotifications?: () => Promise<void>;
}

function NotificationItem({
    notification,
    onMarkAsRead,
    formatDate,
    getNotificationIcon,
    getNotificationTypeLabel,
    variant,
    onClick,
    invitations,
    onAcceptInvitation,
    onDeclineInvitation,
    isInvitationsLoading,
    onRefreshNotifications
}: NotificationItemProps) {
    const isDropdown = variant === 'dropdown';

    const handleMarkAsRead = () => {
        onMarkAsRead(notification.id);
    };

    const handleClick = () => {
        if (onClick) {
            onClick(notification);
        }
    };

    // Check for group invitation by content, not just type (since type might be 9 instead of 3)
    const isGroupInvitation = notification.contentPreview?.includes('mời bạn tham gia nhóm');

    console.log('Notification:', {
        id: notification.id,
        content: notification.contentPreview,
        type: notification.type,
        isGroupInvitation
    });

    console.log('Invitations:', invitations);

    // Find corresponding invitation if this is a group invitation
    const relatedInvitation = isGroupInvitation && invitations?.find(inv => {
        const matches = notification.contentPreview?.includes(inv.groupName) &&
            notification.contentPreview?.includes(inv.invitedByName);
        console.log('Checking invitation:', {
            invitation: inv,
            matches,
            groupName: inv.groupName,
            invitedByName: inv.invitedByName
        });
        return matches;
    });

    console.log('Related invitation:', relatedInvitation);

    const handleAcceptInvitation = async () => {
        if (relatedInvitation && onAcceptInvitation) {
            try {
                await onAcceptInvitation(relatedInvitation.invitationId);
                // Refresh notifications to update status
                if (onRefreshNotifications) {
                    await onRefreshNotifications();
                }
            } catch (error) {
                console.error('Error accepting invitation:', error);
            }
        }
    };

    const handleDeclineInvitation = async () => {
        if (relatedInvitation && onDeclineInvitation) {
            try {
                await onDeclineInvitation(relatedInvitation.invitationId);
                // Refresh notifications to update status
                if (onRefreshNotifications) {
                    await onRefreshNotifications();
                }
            } catch (error) {
                console.error('Error declining invitation:', error);
            }
        }
    };

    if (isDropdown) {
        return (
            <div
                className={`
                    group relative flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:scale-[1.01]
                    ${notification.isRead
                        ? 'hover:bg-white/50 dark:hover:bg-slate-800/50'
                        : 'bg-gradient-to-r from-blue-50/80 to-purple-50/80 dark:from-blue-950/30 dark:to-purple-950/30 hover:from-blue-100/80 hover:to-purple-100/80 dark:hover:from-blue-950/40 dark:hover:to-purple-950/40 border border-blue-200/30 dark:border-blue-800/30'
                    }
                `}
                onClick={handleClick}
            >
                {/* Enhanced Icon */}
                <div className="relative mt-0.5">
                    <div className={`
                        w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium shadow-sm
                        ${notification.isRead
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                            : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md'
                        }
                    `}>
                        {getNotificationIcon(notification.type)}
                    </div>
                    {!notification.isRead && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
                    )}
                </div>

                {/* Enhanced Content */}
                <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-relaxed ${notification.isRead ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>
                        {notification.contentPreview}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                        <p className="text-xs text-muted-foreground">
                            {formatDate(notification.createdAt)}
                        </p>
                        {!notification.isRead && (
                            <div className="flex items-center gap-1">
                                <div className="w-1 h-1 bg-blue-500 rounded-full" />
                                <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">Mới</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Enhanced Actions */}
                <div className="flex items-center gap-1">
                    {!notification.isRead && !isGroupInvitation && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleMarkAsRead}
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-green-100 dark:hover:bg-green-950/20 hover:scale-110"
                        >
                            <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                        </Button>
                    )}

                    {/* Group Invitation Actions */}
                    {isGroupInvitation && relatedInvitation && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleAcceptInvitation}
                                disabled={isInvitationsLoading}
                                className="h-7 w-7 hover:bg-green-100 dark:hover:bg-green-950/20 hover:scale-110"
                                title="Chấp nhận lời mời"
                            >
                                <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleDeclineInvitation}
                                disabled={isInvitationsLoading}
                                className="h-7 w-7 hover:bg-red-100 dark:hover:bg-red-950/20 hover:scale-110"
                                title="Từ chối lời mời"
                            >
                                <X className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Page variant
    return (
        <div className={`
            flex items-start gap-4 p-4 rounded-lg border transition-all duration-200
            ${notification.isRead
                ? 'border-border/50 bg-muted/20 hover:bg-muted/30'
                : 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40'
            }
        `}>
            {/* Icon */}
            <div className="text-2xl mt-1">
                {getNotificationIcon(notification.type)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                    <Badge
                        variant={notification.isRead ? "secondary" : "default"}
                        className="text-xs"
                    >
                        {getNotificationTypeLabel(notification.type)}
                    </Badge>
                    {!notification.isRead && (
                        <Badge variant="destructive" className="text-xs">
                            Chưa đọc
                        </Badge>
                    )}
                </div>

                <p className={`text-base ${notification.isRead ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>
                    {notification.contentPreview}
                </p>

                <p className="text-sm text-muted-foreground mt-2">
                    {formatDate(notification.createdAt)}
                </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
                {!notification.isRead && !isGroupInvitation && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAsRead}
                        className="h-8 px-3"
                    >
                        <Check className="h-4 w-4 mr-1" />
                        Đã đọc
                    </Button>
                )}

                {/* Group Invitation Actions */}
                {isGroupInvitation && relatedInvitation && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleAcceptInvitation}
                            disabled={isInvitationsLoading}
                            className="h-8 px-3 bg-green-600 hover:bg-green-700"
                        >
                            <Check className="h-4 w-4 mr-1" />
                            Chấp nhận
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDeclineInvitation}
                            disabled={isInvitationsLoading}
                            className="h-8 px-3 border-red-300 text-red-600 hover:bg-red-50"
                        >
                            <X className="h-4 w-4 mr-1" />
                            Từ chối
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
