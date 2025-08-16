'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

interface GroupInfo {
    groupId: string;
    groupName: string;
    description: string;
    groupAvatarUrl?: string;
    memberCount: number;
    groupType: number;
}

export default function InvitePage() {
    const params = useParams();
    const router = useRouter();
    const { accessToken, isAuthenticated, user } = useAuthStore();
    const [groupInfo, setGroupInfo] = useState<GroupInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const invitationCode = params.code as string;

    useEffect(() => {
        const fetchGroupInfo = async () => {
            if (!invitationCode) {
                setError('Mã mời không hợp lệ');
                setIsLoading(false);
                return;
            }

            try {
                // Fetch group info using the invitation code
                const response = await fetch(`https://localhost:7007/api/v1/invite-links/${invitationCode}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.data) {
                        setGroupInfo(data.data);
                    } else {
                        setError(data.message || 'Không thể tải thông tin nhóm');
                    }
                } else {
                    setError('Liên kết mời không hợp lệ hoặc đã hết hạn');
                }
            } catch (error) {
                console.error('Error fetching group info:', error);
                setError('Có lỗi xảy ra khi tải thông tin nhóm');
            } finally {
                setIsLoading(false);
            }
        };

        fetchGroupInfo();
    }, [invitationCode]);

    const handleJoinGroup = async () => {
        if (!isAuthenticated || !accessToken) {
            toast.error('Bạn cần đăng nhập để tham gia nhóm');
            router.push('/auth/login');
            return;
        }

        if (!groupInfo) {
            toast.error('Không thể tham gia nhóm');
            return;
        }

        setIsJoining(true);
        try {
            const response = await fetch(`https://localhost:7007/api/v1/groups/${groupInfo.groupId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    toast.success(`Đã tham gia nhóm "${groupInfo.groupName}" thành công!`);
                    router.push(`/dashboard/groups/${groupInfo.groupId}`);
                } else {
                    toast.error(data.message || 'Không thể tham gia nhóm');
                }
            } else {
                toast.error('Có lỗi xảy ra khi tham gia nhóm');
            }
        } catch (error) {
            console.error('Error joining group:', error);
            toast.error('Có lỗi xảy ra khi tham gia nhóm');
        } finally {
            setIsJoining(false);
        }
    };

    const handleGoToLogin = () => {
        router.push('/auth/login');
    };

    const handleGoToRegister = () => {
        router.push('/auth/register');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
                <Card className="w-full max-w-md">
                    <CardContent className="p-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
                        <p className="text-slate-600 dark:text-slate-400">Đang tải thông tin nhóm...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error || !groupInfo) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
                <Card className="w-full max-w-md">
                    <CardContent className="p-8 text-center">
                        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                            Liên kết không hợp lệ
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 mb-6">
                            {error || 'Liên kết mời này không tồn tại hoặc đã hết hạn.'}
                        </p>
                        <Button onClick={() => router.push('/dashboard/groups')} className="w-full">
                            Quay lại trang nhóm
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center pb-4">
                    <div className="mx-auto mb-4">
                        <Avatar className="h-16 w-16 border-4 border-white dark:border-slate-700 shadow-lg">
                            <AvatarImage src={groupInfo.groupAvatarUrl} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-xl font-bold">
                                {groupInfo.groupName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                    </div>
                    <CardTitle className="text-xl text-slate-900 dark:text-slate-100">
                        Bạn được mời tham gia
                    </CardTitle>
                    <CardDescription className="text-base">
                        {groupInfo.groupName}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Group Info */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                                <span className="text-sm text-slate-600 dark:text-slate-400">Thành viên</span>
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {groupInfo.memberCount}
                            </span>
                        </div>

                        {groupInfo.description && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    {groupInfo.description}
                                </p>
                            </div>
                        )}

                        <div className="flex justify-center">
                            <Badge variant="secondary" className="text-xs">
                                {groupInfo.groupType === 1 ? 'Nhóm công khai' : 'Nhóm riêng tư'}
                            </Badge>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        {isAuthenticated ? (
                            <Button
                                onClick={handleJoinGroup}
                                disabled={isJoining}
                                className="w-full"
                                size="lg"
                            >
                                {isJoining ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Đang tham gia...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Tham gia nhóm
                                    </>
                                )}
                            </Button>
                        ) : (
                            <div className="space-y-3">
                                <Button
                                    onClick={handleGoToLogin}
                                    className="w-full"
                                    size="lg"
                                >
                                    <ArrowRight className="h-4 w-4 mr-2" />
                                    Đăng nhập để tham gia
                                </Button>
                                <Button
                                    onClick={handleGoToRegister}
                                    variant="outline"
                                    className="w-full"
                                >
                                    Tạo tài khoản mới
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="text-center">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Bằng cách tham gia, bạn đồng ý với các quy tắc và điều khoản của nhóm
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
