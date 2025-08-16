"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Save, LogOut, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { updateGroup, leaveGroup, deleteGroup } from '@/services/groupService';

interface GroupSettingsTabProps {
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

export function GroupSettingsTab({ group, accessToken, onClose }: GroupSettingsTabProps) {
    const [groupName, setGroupName] = useState(group.name);
    const [groupDescription, setGroupDescription] = useState(group.description || '');
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);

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
        } catch (error) {
            console.error('Error updating group:', error);
            toast.error('Không thể cập nhật thông tin nhóm');
        } finally {
            setIsLoadingUpdate(false);
        }
    };

    const handleLeaveGroup = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        try {
            // Clean group ID - remove 'group-' prefix if exists
            const cleanGroupId = group.id.replace(/^group-/, '');
            const response = await leaveGroup(accessToken, cleanGroupId);

            console.log('Left group successfully:', response);
            toast.success('Đã rời khỏi nhóm');
            onClose();
        } catch (error) {
            console.error('Error leaving group:', error);
            toast.error('Không thể rời khỏi nhóm');
        }
    };

    const handleDeleteGroup = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        if (!confirm('Bạn có chắc chắn muốn xóa nhóm này? Hành động này không thể hoàn tác.')) {
            return;
        }

        try {
            // Clean group ID - remove 'group-' prefix if exists
            const cleanGroupId = group.id.replace(/^group-/, '');
            const response = await deleteGroup(accessToken, cleanGroupId);

            console.log('Group deleted successfully:', response);
            toast.success('Đã xóa nhóm');
            onClose();
        } catch (error) {
            console.error('Error deleting group:', error);
            toast.error('Không thể xóa nhóm');
        }
    };

    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Thay đổi thông tin nhóm</h3>

            <div className="space-y-6">
                {/* Avatar Section */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                    <h4 className="text-lg font-semibold mb-4 text-blue-900 dark:text-blue-100">Ảnh đại diện nhóm</h4>
                    <div className="flex items-center gap-6">
                        <div className="relative">
                            <Avatar className="w-20 h-20 border-4 border-white dark:border-gray-800 shadow-lg">
                                <AvatarImage src={group.avatar} />
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl font-bold">
                                    {group.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <Button
                                size="sm"
                                variant="outline"
                                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full p-0 bg-white dark:bg-gray-800 border-2 border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900"
                            >
                                <Camera className="w-4 h-4 text-blue-600" />
                            </Button>
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                Thay đổi ảnh đại diện để nhóm của bạn trông nổi bật hơn
                            </p>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                    <Camera className="w-4 h-4 mr-2" />
                                    Chọn ảnh
                                </Button>
                                <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                                    Xóa ảnh
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Group Info Section */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
                    <h4 className="text-lg font-semibold mb-4 text-green-900 dark:text-green-100">Thông tin nhóm</h4>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                Tên nhóm
                            </label>
                            <Input
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                placeholder="Nhập tên nhóm mới"
                                className="border-2 focus:border-green-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Tên nhóm sẽ hiển thị cho tất cả thành viên
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                Mô tả nhóm
                            </label>
                            <Textarea
                                value={groupDescription}
                                onChange={(e) => setGroupDescription(e.target.value)}
                                placeholder="Mô tả về nhóm (tùy chọn)"
                                rows={3}
                                className="border-2 focus:border-green-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Mô tả giúp thành viên hiểu rõ hơn về mục đích của nhóm
                            </p>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Button
                                onClick={handleSaveChanges}
                                className="bg-green-600 hover:bg-green-700"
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
                                    setGroupName(group.name);
                                    setGroupDescription(group.description || '');
                                }}
                            >
                                Khôi phục
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
                    <div className="flex items-center gap-2 mb-4">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <h4 className="text-lg font-semibold text-red-900 dark:text-red-100">Khu vực nguy hiểm</h4>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">Rời khỏi nhóm</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Bạn sẽ không thể xem tin nhắn trong nhóm này nữa</p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleLeaveGroup}
                                className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Rời khỏi
                            </Button>
                        </div>
                        {group.isCreated && (
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">Xóa nhóm</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Xóa vĩnh viễn nhóm và tất cả tin nhắn</p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleDeleteGroup}
                                    className="border-red-300 text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Xóa nhóm
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
