"use client";

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, UserPlus, Share2, Edit } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

const API_BASE_URL = 'https://localhost:7007/api/v1';

import { GroupInfoTab } from './tabs/GroupInfoTab';
import { GroupMembersTab } from './tabs/GroupMembersTab';
import { GroupInviteTab } from './tabs/GroupInviteTab';
import { GroupSettingsTab } from './tabs/GroupSettingsTab';

interface GroupMember {
    userId: string;
    fullName: string;
    avatarUrl?: string | null;
    role: 'Admin' | 'Member';
    presenceStatus: 'Online' | 'Offline' | 'Away';
    joinedAt: string;
}

interface GroupDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    group: {
        id: string;
        name: string;
        description?: string;
        avatar?: string;
        memberCount: number;
        isCreated: boolean;
    };
    onGroupUpdate?: (groupId: string, updates: { memberCount?: number }) => void;
}

export function GroupDetailsModal({ isOpen, onClose, group, onGroupUpdate }: GroupDetailsModalProps) {
    const { accessToken } = useAuthStore();
    const [activeTab, setActiveTab] = useState('info');
    const [members, setMembers] = useState<GroupMember[]>([]);
    const [isLoadingMembers, setIsLoadingMembers] = useState(false);

    // Load members when members tab is opened
    useEffect(() => {
        if (activeTab === 'members' && members.length === 0) {
            loadMembers();
        }
    }, [activeTab]);

    const loadMembers = async () => {
        if (!accessToken) {
            return;
        }

        setIsLoadingMembers(true);
        try {
            const { getGroupMembers } = await import('@/services/groupService');
            console.log('🔍 Loading members for group:', group.id);

            // Clean group ID - remove 'group-' prefix if exists
            const cleanGroupId = group.id.replace(/^group-/, '');
            console.log('🧹 Cleaned group ID:', cleanGroupId);

            // Use the correct endpoint based on Swagger documentation
            const response = await getGroupMembers(accessToken, cleanGroupId);
            console.log('📋 Response:', response);

            if (response.success && response.data?.items) {
                setMembers(response.data.items);

                // Update the group's memberCount to reflect the actual number of members
                const actualMemberCount = response.data.items.length;
                console.log(`📊 Updating memberCount from ${group.memberCount} to ${actualMemberCount}`);

                // Update the group object to reflect the actual member count
                group.memberCount = actualMemberCount;

                // Notify parent component about the member count update
                if (onGroupUpdate) {
                    onGroupUpdate(group.id, { memberCount: actualMemberCount });
                }

                toast.success(`Đã tải ${actualMemberCount} thành viên`);
            } else {
                setMembers([]);
                toast.error('Không thể tải danh sách thành viên');
            }
        } catch (error) {
            console.error('❌ Error loading members:', error);
            setMembers([]);
            toast.error('Không thể tải danh sách thành viên');
        } finally {
            setIsLoadingMembers(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto bg-white dark:bg-gray-900 border-0 shadow-2xl">
                <DialogHeader className="border-b border-gray-200 dark:border-gray-700 pb-4">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-gray-900 dark:text-white">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            Chi tiết nhóm
                        </DialogTitle>
                    </div>
                </DialogHeader>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col">
                    <TabsList className="grid w-full grid-cols-4 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex-shrink-0">
                        <TabsTrigger value="info" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
                            <Users className="w-4 h-4 mr-2" />
                            Thông tin
                        </TabsTrigger>
                        <TabsTrigger value="members" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Thành viên
                        </TabsTrigger>
                        <TabsTrigger value="invite" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
                            <Share2 className="w-4 h-4 mr-2" />
                            Mời bạn bè
                        </TabsTrigger>
                        <TabsTrigger value="settings" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm">
                            <Edit className="w-4 h-4 mr-2" />
                            Thay đổi thông tin
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="info" className="space-y-6 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg pb-8">
                        <GroupInfoTab
                            group={group}
                            accessToken={accessToken}
                            onClose={onClose}
                        />
                    </TabsContent>

                    <TabsContent value="members" className="space-y-4 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg pb-8">
                        <GroupMembersTab
                            group={group}
                            members={members}
                            isLoading={isLoadingMembers}
                            accessToken={accessToken}
                        />
                    </TabsContent>

                    <TabsContent value="invite" className="space-y-4 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg pb-8">
                        <GroupInviteTab
                            group={group}
                            accessToken={accessToken}
                        />
                    </TabsContent>

                    <TabsContent value="settings" className="space-y-4 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg pb-8">
                        <GroupSettingsTab
                            group={group}
                            accessToken={accessToken}
                            onClose={onClose}
                        />
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
