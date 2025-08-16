"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Users, MoreHorizontal, Crown, Shield, Loader2, Search } from 'lucide-react';

interface GroupMember {
    userId: string;
    fullName: string;
    avatarUrl?: string | null;
    role: 'Admin' | 'Member';
    presenceStatus: 'Online' | 'Offline' | 'Away';
    joinedAt: string;
}

interface GroupMembersTabProps {
    group: {
        id: string;
        name: string;
        description?: string;
        avatar?: string;
        memberCount: number;
        isCreated: boolean;
    };
    members: GroupMember[];
    isLoading: boolean;
    accessToken: string | null;
}

export function GroupMembersTab({ group, members, isLoading, accessToken }: GroupMembersTabProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMembers, setFilteredMembers] = useState<GroupMember[]>([]);

    // Filter members based on search term
    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredMembers(members);
        } else {
            const filtered = members.filter(member =>
                member.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.role.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredMembers(filtered);
        }
    }, [members, searchTerm]);
    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'Admin':
                return <Crown className="w-4 h-4 text-yellow-500" />;
            case 'Moderator':
                return <Shield className="w-4 h-4 text-blue-500" />;
            default:
                return null;
        }
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'Admin':
                return <Badge variant="default" className="bg-yellow-500 text-white">Quản trị viên</Badge>;
            case 'Moderator':
                return <Badge variant="secondary">Điều hành viên</Badge>;
            default:
                return <Badge variant="outline">Thành viên</Badge>;
        }
    };

    const formatJoinedDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Thành viên nhóm</h3>
                <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {members.length} thành viên thực tế
                    </Badge>
                    {group.isCreated && (
                        <Button size="sm" variant="outline" className="hover:bg-blue-50 dark:hover:bg-blue-900/20">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Mời thêm
                        </Button>
                    )}
                </div>
            </div>

            {/* Search Bar */}
            <div className="mb-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        type="text"
                        placeholder="Tìm kiếm thành viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 border-2 focus:border-blue-500"
                    />
                </div>
            </div>

            <div className="space-y-3">
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                        <span className="ml-2 text-gray-600">Đang tải thành viên...</span>
                    </div>
                ) : filteredMembers.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                        <p>{searchTerm ? 'Không tìm thấy thành viên nào' : 'Chưa có thành viên nào'}</p>
                    </div>
                ) : (
                    filteredMembers.map((member) => (
                        <div key={member.userId} className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200 hover:shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Avatar className="w-12 h-12 border-2 border-white dark:border-gray-800 shadow-sm">
                                        <AvatarImage src={member.avatarUrl || undefined} />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                                            {member.fullName.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    {member.presenceStatus === 'Online' && (
                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-3 border-white dark:border-gray-800 rounded-full shadow-sm" />
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900 dark:text-white">{member.fullName}</span>
                                        {getRoleIcon(member.role)}
                                    </div>
                                    <p className="text-xs text-gray-400">Tham gia {formatJoinedDate(member.joinedAt)}</p>
                                    <p className="text-xs text-gray-500 capitalize">
                                        {member.presenceStatus === 'Online' ? 'Đang hoạt động' :
                                            member.presenceStatus === 'Away' ? 'Vắng mặt' : 'Ngoại tuyến'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {getRoleBadge(member.role)}
                                <Button variant="ghost" size="sm" className="hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <MoreHorizontal className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
