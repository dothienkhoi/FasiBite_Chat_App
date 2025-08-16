"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Copy, Loader2, Search, Users, UserCheck, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { inviteMember, createInviteLink } from '@/services/groupService';
import { searchUsers, User } from '@/services/userService';
import { convertBackendUrlToFrontend, createFallbackInviteLink, getFrontendBaseUrl } from '@/lib/utils/urlUtils';

interface InvitationStatus {
    userId: string;
    status: 'pending' | 'accepted' | 'declined';
    invitedAt: string;
}

interface GroupInviteTabProps {
    group: {
        id: string;
        name: string;
        description?: string;
        avatar?: string;
        memberCount: number;
        isCreated: boolean;
    };
    accessToken: string | null;
}

export function GroupInviteTab({ group, accessToken }: GroupInviteTabProps) {
    const [inviteInput, setInviteInput] = useState('');
    const [isLoadingInvite, setIsLoadingInvite] = useState(false);
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [invitedUsers, setInvitedUsers] = useState<Set<string>>(new Set());
    const [invitingUsers, setInvitingUsers] = useState<Set<string>>(new Set());
    const [invitationStatuses, setInvitationStatuses] = useState<Map<string, InvitationStatus>>(new Map());
    const [isCreatingLink, setIsCreatingLink] = useState(false);
    const [inviteLink, setInviteLink] = useState('');
    const [invitationCode, setInvitationCode] = useState('');
    const [isLinkGenerated, setIsLinkGenerated] = useState(false);
    const [isInitializing, setIsInitializing] = useState(true);

    // Tự động tạo link mời khi component mount
    useEffect(() => {
        const initializeInviteLink = async () => {
            if (accessToken && group?.id && !isLinkGenerated) {
                setIsInitializing(true);
                await createInviteLinkForGroup();
                setIsInitializing(false);
            } else {
                setIsInitializing(false);
            }
        };

        initializeInviteLink();
    }, [accessToken, group?.id]);

    const handleInviteSelectedUsers = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        if (selectedUsers.size === 0) {
            toast.error('Vui lòng chọn người dùng để mời');
            return;
        }

        setIsLoadingInvite(true);
        try {
            const cleanGroupId = group.id.replace(/^group-/, '');
            const selectedUserList = Array.from(selectedUsers);

            // Mời từng người một
            for (const userId of selectedUserList) {
                const user = searchResults.find(u => u.userId === userId);
                if (user) {
                    // Sử dụng email nếu có, hoặc userId nếu không có email
                    const emailToUse = user.email || `${user.userId}@temp.com`;

                    await inviteMember(accessToken, cleanGroupId, emailToUse);
                    setInvitedUsers(prev => new Set(prev).add(userId));

                    // Thêm trạng thái mời
                    setInvitationStatuses(prev => {
                        const newMap = new Map(prev);
                        newMap.set(userId, {
                            userId,
                            status: 'pending',
                            invitedAt: new Date().toISOString()
                        });
                        return newMap;
                    });
                }
            }

            toast.success(`Đã gửi lời mời cho ${selectedUsers.size} người dùng`);
            setSelectedUsers(new Set());
            setSearchResults([]);
            setInviteInput('');
        } catch (error) {
            console.error('Error inviting users:', error);
            toast.error('Không thể gửi lời mời');
        } finally {
            setIsLoadingInvite(false);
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
                // Sử dụng fullUrl và invitationCode từ API response
                let newInviteLink = response.data.fullUrl || response.data.inviteLink || response.data.link || '';
                const newInvitationCode = response.data.invitationCode || '';
                
                // Chuyển đổi domain từ backend sang frontend
                newInviteLink = convertBackendUrlToFrontend(newInviteLink);

                setInviteLink(newInviteLink);
                setInvitationCode(newInvitationCode);
                setIsLinkGenerated(true);
            } else {
                throw new Error(response.message || 'Không thể tạo link mời');
            }
        } catch (error) {
            console.error('Error creating invite link:', error);
            // Không hiển thị toast error khi khởi tạo
        }
    };

    const handleCreateInviteLink = async () => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return;
        }

        setIsCreatingLink(true);
        try {
            await createInviteLinkForGroup();
            toast.success('Đã tạo link mời thành công');
        } catch (error) {
            console.error('Error creating invite link:', error);
            toast.error('Không thể tạo link mời');
        } finally {
            setIsCreatingLink(false);
        }
    };

    const handleCopyInviteLink = () => {
        if (!inviteLink) {
            toast.error('Chưa có link mời để sao chép');
            return;
        }

        navigator.clipboard.writeText(inviteLink);
        toast.success('Đã sao chép link mời');
    };

    // Search users with debounce when typing in invite input
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (inviteInput.trim().length >= 2) {
                performSearch();
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [inviteInput]);

    const performSearch = async () => {
        if (!accessToken || !inviteInput.trim()) return;

        setIsSearching(true);
        try {
            const cleanGroupId = group.id.replace(/^group-/, '');
            const response = await searchUsers(accessToken, {
                query: inviteInput.trim(),
                excludeGroupId: cleanGroupId,
                pageNumber: 1,
                pageSize: 10
            });

            if (response.success && response.data?.items) {
                setSearchResults(response.data.items);
            } else {
                setSearchResults([]);
            }
        } catch (error) {
            console.error('❌ Error searching users:', error);
            toast.error('Không thể tìm kiếm người dùng');
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    const handleUserSelection = (userId: string) => {
        setSelectedUsers(prev => {
            const newSet = new Set(prev);
            if (newSet.has(userId)) {
                newSet.delete(userId);
            } else {
                newSet.add(userId);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        const availableUsers = searchResults.filter(user => {
            const invitationStatus = invitationStatuses.get(user.userId);
            // Chỉ chọn những người: chưa chấp nhận, không đang pending
            return invitationStatus?.status !== 'accepted' &&
                invitationStatus?.status !== 'pending';
        });

        if (availableUsers.length === 0) return;

        const allSelected = availableUsers.every(user => selectedUsers.has(user.userId));

        if (allSelected) {
            // Deselect all
            setSelectedUsers(new Set());
        } else {
            // Select all available users
            setSelectedUsers(new Set(availableUsers.map(user => user.userId)));
        }
    };

    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Mời bạn bè tham gia</h3>

            <div className="space-y-6">
                {/* Email Invite Section with Search */}
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                    <h4 className="text-lg font-semibold mb-3 text-green-900 dark:text-green-100">Mời bằng email hoặc tên</h4>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                Tìm kiếm và mời người dùng
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    value={inviteInput}
                                    onChange={(e) => setInviteInput(e.target.value)}
                                    placeholder="Nhập email hoặc tên để tìm kiếm..."
                                    className="pl-10 border-2 focus:border-green-500"
                                />
                            </div>
                        </div>

                        {/* Search Results */}
                        {isSearching && (
                            <div className="flex items-center justify-center py-4">
                                <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                                <span className="ml-2 text-gray-600">Đang tìm kiếm...</span>
                            </div>
                        )}

                        {!isSearching && searchResults.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Users className="w-4 h-4" />
                                        <span>Tìm thấy {searchResults.length} người dùng</span>
                                    </div>
                                    <Button
                                        size="sm"
                                        onClick={handleSelectAll}
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        {searchResults.filter(user => {
                                            const invitationStatus = invitationStatuses.get(user.userId);
                                            return invitationStatus?.status !== 'accepted' &&
                                                invitationStatus?.status !== 'pending';
                                        }).every(user => selectedUsers.has(user.userId))
                                            ? 'Bỏ chọn tất cả'
                                            : 'Chọn tất cả'}
                                    </Button>
                                </div>
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                    {searchResults.map((user) => (
                                        <div key={user.userId} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedUsers.has(user.userId)}
                                                    onChange={() => handleUserSelection(user.userId)}
                                                    disabled={(() => {
                                                        const invitationStatus = invitationStatuses.get(user.userId);
                                                        const isDisabled = invitationStatus?.status === 'accepted' ||
                                                            invitationStatus?.status === 'pending';
                                                        console.log(`🔍 Checkbox for ${user.fullName}:`, {
                                                            userId: user.userId,
                                                            checked: selectedUsers.has(user.userId),
                                                            disabled: isDisabled,
                                                            hasEmail: !!user.email,
                                                            status: invitationStatus?.status
                                                        });
                                                        return isDisabled;
                                                    })()}
                                                    className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                />
                                                <Avatar className="w-10 h-10">
                                                    <AvatarImage src={user.avatarUrl || undefined} />
                                                    <AvatarFallback className="bg-gradient-to-br from-green-500 to-blue-600 text-white font-semibold">
                                                        {user.fullName.charAt(0).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{user.fullName}</p>
                                                    {user.email && (
                                                        <p className="text-sm text-gray-500">{user.email}</p>
                                                    )}
                                                    <p className="text-xs text-gray-400">ID: {user.userId}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {(() => {
                                                    const invitationStatus = invitationStatuses.get(user.userId);

                                                    if (invitationStatus) {
                                                        switch (invitationStatus.status) {
                                                            case 'accepted':
                                                                return (
                                                                    <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                                                        <UserCheck className="w-3 h-3 mr-1" />
                                                                        Thành viên
                                                                    </Badge>
                                                                );
                                                            case 'declined':
                                                                return (
                                                                    <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                                                        <UserX className="w-3 h-3 mr-1" />
                                                                        Từ chối
                                                                    </Badge>
                                                                );
                                                            case 'pending':
                                                            default:
                                                                return (
                                                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                                                        Đã mời
                                                                    </Badge>
                                                                );
                                                        }
                                                    } else if (invitedUsers.has(user.userId)) {
                                                        return (
                                                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                                                Đã mời
                                                            </Badge>
                                                        );
                                                    } else {
                                                        return (
                                                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                                <UserPlus className="w-3 h-3 mr-1" />
                                                                Có thể mời
                                                            </Badge>
                                                        );
                                                    }
                                                })()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {!isSearching && inviteInput.trim().length >= 2 && searchResults.length === 0 && (
                            <div className="text-center py-4 text-gray-500">
                                <UserX className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                <p>Không tìm thấy người dùng nào</p>
                            </div>
                        )}

                        {/* Invite Selected Users Button */}
                        <div className="flex gap-3">
                            {(() => {
                                console.log('🔍 Button render - selectedUsers.size:', selectedUsers.size);
                                console.log('🔍 Button render - selectedUsers:', Array.from(selectedUsers));
                                return null;
                            })()}
                            <Button
                                onClick={handleInviteSelectedUsers}
                                className="bg-green-600 hover:bg-green-700 px-6"
                                disabled={isLoadingInvite || selectedUsers.size === 0}
                            >
                                {isLoadingInvite ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <UserPlus className="w-4 h-4 mr-2" />
                                )}
                                {isLoadingInvite ? 'Đang gửi...' : `Mời ${selectedUsers.size} người`}
                            </Button>
                            {selectedUsers.size > 0 && (
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    Đã chọn {selectedUsers.size} người
                                </Badge>
                            )}

                        </div>
                    </div>
                </div>

                {/* Share Link Section */}
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                    <h4 className="text-lg font-semibold mb-3 text-purple-900 dark:text-purple-100">Chia sẻ link mời</h4>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                Link mời nhóm
                            </label>
                            <div className="flex gap-3">
                                {isInitializing ? (
                                    <div className="flex-1 flex items-center justify-center py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md">
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        <span className="text-sm text-gray-500">Đang tạo link mời...</span>
                                    </div>
                                ) : (
                                    <Input
                                        value={inviteLink || createFallbackInviteLink(group.id)}
                                        readOnly
                                        className="flex-1 border-2 bg-gray-50 dark:bg-gray-800"
                                        placeholder="Link mời sẽ được tạo tự động..."
                                    />
                                )}
                                <Button
                                    variant="outline"
                                    onClick={handleCopyInviteLink}
                                    disabled={isInitializing || !inviteLink}
                                    className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20 disabled:opacity-50"
                                >
                                    <Copy className="w-4 h-4 mr-2" />
                                    Sao chép
                                </Button>
                            </div>
                        </div>

                        {!isInitializing && invitationCode && (
                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                                    Mã mời (Invitation Code)
                                </label>
                                <div className="flex gap-3">
                                    <Input
                                        value={invitationCode}
                                        readOnly
                                        className="flex-1 border-2 bg-gray-50 dark:bg-gray-800 font-mono text-center"
                                    />
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            navigator.clipboard.writeText(invitationCode);
                                            toast.success('Đã sao chép mã mời');
                                        }}
                                        className="border-purple-300 text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                                    >
                                        <Copy className="w-4 h-4 mr-2" />
                                        Sao chép mã
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <Button
                                onClick={handleCreateInviteLink}
                                disabled={isCreatingLink || isInitializing}
                                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
                            >
                                {isCreatingLink ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <UserPlus className="w-4 h-4 mr-2" />
                                )}
                                {isCreatingLink ? 'Đang tạo...' : 'Tạo link mới'}
                            </Button>
                            {!isInitializing && inviteLink && (
                                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                    Link đã tạo
                                </Badge>
                            )}
                            {isInitializing && (
                                <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    Đang tạo...
                                </Badge>
                            )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Tạo link mời mới hoặc chia sẻ link hiện tại với bạn bè để họ có thể tham gia nhóm trực tiếp
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
