"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Edit, Save, Copy, Share2, Crown, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { updateGroup, createInviteLink } from '@/services/groupService';
import { convertBackendUrlToFrontend, createFallbackInviteLink } from '@/lib/utils/urlUtils';

interface GroupInfoTabProps {
    group: {
        id: string;
        name: string;
        description?: string;
        avatar?: string;
        memberCount: number;
        isCreated: boolean;
    };
    accessToken: string | null;
    onClose: () => void;
}

export function GroupInfoTab({ group, accessToken, onClose }: GroupInfoTabProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [groupName, setGroupName] = useState(group.name);
    const [groupDescription, setGroupDescription] = useState(group.description || '');
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
    const [inviteLink, setInviteLink] = useState('');
    const [isLoadingInviteLink, setIsLoadingInviteLink] = useState(false);

    // Tự động tạo link mời khi component mount
    useEffect(() => {
        const initializeInviteLink = async () => {
            if (accessToken && group?.id && !inviteLink) {
                await createInviteLinkForGroup();
            }
        };

        initializeInviteLink();
    }, [accessToken, group?.id]);

    const handleSaveChanges = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        if (!groupName.trim()) {
            toast.error('Tên nhóm không được để trống');
            return;
        }

        setIsLoadingUpdate(true);
        try {
            // Clean group ID - remove 'group-' prefix if exists
            const cleanGroupId = group.id.replace(/^group-/, '');
            const response = await updateGroup(accessToken, cleanGroupId, {
                name: groupName,
                description: groupDescription
            });

            console.log('Group updated successfully:', response);
            toast.success('Cập nhật thông tin nhóm thành công');
            setIsEditing(false);
        } catch (error) {
            console.error('Error updating group:', error);
            toast.error('Không thể cập nhật thông tin nhóm');
        } finally {
            setIsLoadingUpdate(false);
        }
    };

    const createInviteLinkForGroup = async () => {
        if (!accessToken) {
            return;
        }

        try {
            const cleanGroupId = group.id.replace(/^group-/, '');
            const response = await createInviteLink(accessToken, cleanGroupId, 24, 10);

            if (response.success && response.data) {
                let newInviteLink = response.data.fullUrl || response.data.inviteLink || response.data.link || '';

                // Chuyển đổi domain từ backend sang frontend
                newInviteLink = convertBackendUrlToFrontend(newInviteLink);

                setInviteLink(newInviteLink);
                return newInviteLink;
            } else {
                throw new Error(response.message || 'Không thể tạo link mời');
            }
        } catch (error) {
            console.error('Error creating invite link:', error);
            return null;
        }
    };

    const handleCopyInviteLink = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        setIsLoadingInviteLink(true);
        try {
            let linkToCopy = inviteLink;

            // Nếu chưa có link, tạo mới
            if (!linkToCopy) {
                linkToCopy = await createInviteLinkForGroup();
            }

            if (linkToCopy) {
                navigator.clipboard.writeText(linkToCopy);
                toast.success('Đã sao chép link mời');
            } else {
                // Fallback to old method if API fails
                const fallbackLink = createFallbackInviteLink(group.id);
                navigator.clipboard.writeText(fallbackLink);
                toast.success('Đã sao chép link mời (fallback)');
            }
        } catch (error) {
            console.error('Error copying invite link:', error);
            toast.error('Không thể sao chép link mời');
        } finally {
            setIsLoadingInviteLink(false);
        }
    };

    return (
        <>
            {/* Group Avatar & Basic Info */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-start gap-6">
                    <div className="relative">
                        <Avatar className="w-24 h-24 border-4 border-white dark:border-gray-800 shadow-lg">
                            <AvatarImage src={group.avatar} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-2xl font-bold">
                                {group.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        {group.isCreated && (
                            <Button
                                size="sm"
                                variant="outline"
                                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full p-0 bg-white dark:bg-gray-800 border-2 border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900"
                            >
                                <Camera className="w-5 h-5 text-blue-600" />
                            </Button>
                        )}
                    </div>

                    <div className="flex-1 space-y-4">
                        {isEditing ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Tên nhóm
                                    </label>
                                    <Input
                                        value={groupName}
                                        onChange={(e) => setGroupName(e.target.value)}
                                        placeholder="Nhập tên nhóm"
                                        className="text-lg font-semibold border-2 focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Mô tả nhóm
                                    </label>
                                    <Textarea
                                        value={groupDescription}
                                        onChange={(e) => setGroupDescription(e.target.value)}
                                        placeholder="Mô tả về nhóm (tùy chọn)"
                                        rows={3}
                                        className="border-2 focus:border-blue-500"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <Button
                                        onClick={handleSaveChanges}
                                        className="bg-blue-600 hover:bg-blue-700"
                                        disabled={isLoadingUpdate}
                                    >
                                        {isLoadingUpdate ? (
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4 mr-2" />
                                        )}
                                        {isLoadingUpdate ? 'Đang lưu...' : 'Lưu thay đổi'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setIsEditing(false);
                                            setGroupName(group.name);
                                            setGroupDescription(group.description || '');
                                        }}
                                    >
                                        Hủy
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{group.name}</h3>
                                    {group.isCreated && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setIsEditing(true)}
                                            className="hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        >
                                            <Edit className="w-4 h-4 text-blue-600" />
                                        </Button>
                                    )}
                                </div>
                                {group.description && (
                                    <p className="text-gray-600 dark:text-gray-400 text-lg">
                                        {group.description}
                                    </p>
                                )}
                                <div className="flex items-center gap-6 text-sm text-gray-500">
                                    <span className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full">
                                        <Users className="w-4 h-4 text-blue-600" />
                                        {group.memberCount} thành viên
                                    </span>
                                    <span className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 px-3 py-1 rounded-full">
                                        <Crown className="w-4 h-4 text-yellow-600" />
                                        {group.isCreated ? 'Bạn tạo' : 'Người khác tạo'}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <h4 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Thao tác nhanh</h4>
                <div className="grid grid-cols-2 gap-4">
                    <Button
                        variant="outline"
                        onClick={handleCopyInviteLink}
                        disabled={isLoadingInviteLink}
                        className="h-12 hover:bg-blue-50 dark:hover:bg-blue-900/20 disabled:opacity-50"
                    >
                        {isLoadingInviteLink ? (
                            <Loader2 className="w-5 h-5 mr-3 text-blue-600 animate-spin" />
                        ) : (
                            <Copy className="w-5 h-5 mr-3 text-blue-600" />
                        )}
                        {isLoadingInviteLink ? 'Đang tạo...' : 'Sao chép link mời'}
                    </Button>
                    <Button variant="outline" className="h-12 hover:bg-green-50 dark:hover:bg-green-900/20">
                        <Share2 className="w-5 h-5 mr-3 text-green-600" />
                        Chia sẻ nhóm
                    </Button>
                </div>

            </div>
        </>
    );
}
