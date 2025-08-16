// src/components/features/dashboard/notifications/InvitationsList.tsx

"use client";

import { useState, useEffect } from 'react';
import { Users, Check, X, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useInvitations } from '@/hooks/useInvitations';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

export function InvitationsList() {
    const {
        invitations,
        isLoading,
        error,
        acceptInvitation,
        declineInvitation,
        fetchInvitations
    } = useInvitations();

    useEffect(() => {
        fetchInvitations();
    }, [fetchInvitations]);

    const handleAccept = async (invitationId: number) => {
        try {
            await acceptInvitation(invitationId);
        } catch (error) {
            console.error('Error accepting invitation:', error);
        }
    };

    const handleDecline = async (invitationId: number) => {
        try {
            await declineInvitation(invitationId);
        } catch (error) {
            console.error('Error declining invitation:', error);
        }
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

    if (isLoading && invitations.length === 0) {
        return (
            <div className="text-center py-8">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-500" />
                <p className="text-sm text-gray-600">Đang tải lời mời...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 text-sm">
                    <strong>Lỗi:</strong> {error}
                </p>
            </div>
        );
    }

    if (invitations.length === 0) {
        return (
            <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">Không có lời mời tham gia nhóm nào</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Lời mời tham gia nhóm</h3>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchInvitations}
                    disabled={isLoading}
                >
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    Làm mới
                </Button>
            </div>

            <ScrollArea className="max-h-[400px]">
                <div className="space-y-3">
                    {invitations.map((invitation) => (
                        <div
                            key={invitation.invitationId}
                            className="flex items-start gap-4 p-4 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-950/40 transition-all duration-200"
                        >
                            {/* Icon */}
                            <div className="text-2xl mt-1">
                                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                    <Badge variant="default" className="text-xs">
                                        Lời mời nhóm
                                    </Badge>
                                    <Badge variant="secondary" className="text-xs">
                                        Chờ phản hồi
                                    </Badge>
                                </div>

                                <p className="text-base font-medium">
                                    {invitation.invitedByName} đã mời bạn tham gia nhóm {invitation.groupName}
                                </p>

                                <p className="text-sm text-muted-foreground mt-2">
                                    Nhóm: {invitation.groupName}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={() => handleAccept(invitation.invitationId)}
                                    disabled={isLoading}
                                    className="h-8 px-3 bg-green-600 hover:bg-green-700"
                                >
                                    <Check className="h-4 w-4 mr-1" />
                                    Chấp nhận
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDecline(invitation.invitationId)}
                                    disabled={isLoading}
                                    className="h-8 px-3 border-red-300 text-red-600 hover:bg-red-50"
                                >
                                    <X className="h-4 w-4 mr-1" />
                                    Từ chối
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}

