"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    MessageSquare,
    Users,
    Search,
    Plus,
    MoreHorizontal,
    User,
    Hash
} from 'lucide-react';
import { ChatView, Conversation, User as UserType, Group } from '@/types/chat';
import { useAuthStore } from '@/store/authStore';
import { groupService } from '@/services/groupService';
import { toast } from 'sonner';

// Function to generate consistent avatar color based on group name
const getGroupAvatarColor = (groupName: string): string => {
    // Use the same gradient as GroupCard for consistency
    return 'bg-gradient-to-br from-blue-500 to-purple-600';
};

interface ChatSidebarProps {
    currentView: ChatView;
    onViewChange: (view: ChatView) => void;
    selectedConversationId: string | null;
    onConversationSelect: (id: string) => void;
    onGroupsUpdate?: (groups: Group[]) => void;
    groups?: Group[]; // Add groups prop
}

export function ChatSidebar({
    currentView,
    onViewChange,
    selectedConversationId,
    onConversationSelect,
    onGroupsUpdate,
    groups: externalGroups = []
}: ChatSidebarProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [internalGroups, setInternalGroups] = useState<Group[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { user, accessToken } = useAuthStore();

    // Use external groups if provided, otherwise use internal groups
    const groups = externalGroups.length > 0 ? externalGroups : internalGroups;

    console.log('ChatSidebar groups:', groups);
    console.log('External groups:', externalGroups);
    console.log('Internal groups:', internalGroups);

    // TODO: Fetch data from API
    const users: UserType[] = [];
    const conversations: Conversation[] = [];

    // Fetch user's groups when component mounts or when currentView changes to 'group'
    useEffect(() => {
        if (currentView === 'group' && accessToken) {
            fetchUserGroups();
        }
    }, [currentView, accessToken]);

    const fetchUserGroups = async () => {
        if (!accessToken) {
            toast.error('Vui lòng đăng nhập để xem nhóm');
            return;
        }

        setIsLoading(true);
        try {
            const response = await groupService.getGroups(accessToken);
            console.log('Fetched groups:', response);

            console.log('Raw API response:', response);

            // Transform API response to Group format and fetch detailed info for each group
            const transformedGroups: Group[] = await Promise.all(
                response.map(async (groupResponse: any) => {
                    console.log('Processing group response:', groupResponse);

                    try {
                        // Fetch detailed group info to get accurate memberCount
                        const detailedGroup = await groupService.getGroupById(groupResponse.data.groupId, accessToken);
                        console.log('Detailed group info for', groupResponse.data.groupName, ':', detailedGroup);

                        const group = {
                            id: groupResponse.data.groupId,
                            name: groupResponse.data.groupName,
                            avatar: groupResponse.data.groupAvatarUrl,
                            memberCount: detailedGroup.data.memberCount || groupResponse.data.memberCount || 0,
                            isCreated: groupResponse.data.isCreated || false,
                            isJoined: groupResponse.data.isJoined || true,
                            lastMessage: undefined // TODO: Add last message if available
                        };
                        console.log('Transformed group with detailed info:', group);
                        return group;
                    } catch (detailError) {
                        console.error('Error fetching detailed info for group', groupResponse.data.groupName, ':', detailError);
                        // Fallback to basic info if detailed fetch fails
                        const group = {
                            id: groupResponse.data.groupId,
                            name: groupResponse.data.groupName,
                            avatar: groupResponse.data.groupAvatarUrl,
                            memberCount: groupResponse.data.memberCount || 0,
                            isCreated: groupResponse.data.isCreated || false,
                            isJoined: groupResponse.data.isJoined || true,
                            lastMessage: undefined
                        };
                        console.log('Transformed group (fallback):', group);
                        return group;
                    }
                })
            );

            setInternalGroups(transformedGroups);
            onGroupsUpdate?.(transformedGroups);
        } catch (error) {
            console.error('Error fetching groups:', error);
            toast.error('Không thể tải danh sách nhóm');
        } finally {
            setIsLoading(false);
        }
    };

    const renderNavigation = () => (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Tin nhắn</h2>
                <Button size="sm" variant="ghost">
                    <Plus className="h-4 w-4" />
                </Button>
            </div>

            <div className="flex space-x-1">
                <Button
                    variant={currentView === 'conversations' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => onViewChange('conversations')}
                    className="flex-1"
                >
                    <MessageSquare className="h-4 w-4 mr-1 lg:mr-2" />
                    <span className="hidden sm:inline">Tất cả</span>
                </Button>
                <Button
                    variant={currentView === 'direct' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => onViewChange('direct')}
                    className="flex-1"
                >
                    <User className="h-4 w-4 mr-1 lg:mr-2" />
                    <span className="hidden sm:inline">Cá nhân</span>
                </Button>
                <Button
                    variant={currentView === 'group' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => onViewChange('group')}
                    className="flex-1"
                >
                    <Users className="h-4 w-4 mr-1 lg:mr-2" />
                    <span className="hidden sm:inline">Nhóm</span>
                </Button>
            </div>
        </div>
    );

    const renderSearch = () => (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    placeholder="Tìm kiếm..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                />
            </div>
            {searchQuery.trim() && (
                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {(() => {
                        switch (currentView) {
                            case 'conversations':
                                const filteredConversations = conversations.filter(conversation =>
                                    conversation.participants.some(participant =>
                                        participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                        participant.email.toLowerCase().includes(searchQuery.toLowerCase())
                                    )
                                );
                                return `Tìm thấy ${filteredConversations.length} cuộc trò chuyện`;
                            case 'direct':
                                const filteredUsers = users.filter(user =>
                                    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    user.email.toLowerCase().includes(searchQuery.toLowerCase())
                                );
                                return `Tìm thấy ${filteredUsers.length} người dùng`;
                            case 'group':
                                const filteredGroups = groups.filter(group =>
                                    group.name.toLowerCase().includes(searchQuery.toLowerCase())
                                );
                                return `Tìm thấy ${filteredGroups.length} nhóm`;
                            default:
                                return '';
                        }
                    })()}
                </div>
            )}
        </div>
    );

    // Helper function to highlight search terms
    const highlightText = (text: string, searchTerm: string) => {
        if (!searchTerm.trim()) return text;

        const regex = new RegExp(`(${searchTerm})`, 'gi');
        const parts = text.split(regex);

        return parts.map((part, index) =>
            regex.test(part) ? (
                <span key={index} className="bg-yellow-200 dark:bg-yellow-800 font-medium">
                    {part}
                </span>
            ) : part
        );
    };

    const renderConversationItem = (conversation: Conversation) => {
        const participant = conversation.participants[0];
        const isGroup = conversation.type === 'group';
        const isSelected = isGroup
            ? selectedConversationId === `group-${conversation.id}`
            : selectedConversationId === conversation.id;

        return (
            <div
                key={conversation.id}
                className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-r-2 border-blue-500' : ''
                    }`}
                onClick={() => {
                    if (isGroup) {
                        // For groups, we'll use a special prefix to identify group conversations
                        onConversationSelect(`group-${conversation.id}`);
                    } else {
                        onConversationSelect(conversation.id);
                    }
                }}
            >
                <div className="relative">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={participant.avatar} />
                        <AvatarFallback className={isGroup ? `${getGroupAvatarColor(participant.name)} text-white font-semibold` : ''}>
                            {isGroup ? participant.name.charAt(0).toUpperCase() : participant.name.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                    {participant.isOnline && !isGroup && (
                        <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                    )}
                </div>

                <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {highlightText(participant.name, searchQuery)}
                        </p>
                        {conversation.lastMessage && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(conversation.lastMessage.timestamp).toLocaleTimeString('vi-VN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {isGroup ? `Chưa có tin nhắn` : (
                                searchQuery.trim() && conversation.type === 'direct'
                                    ? highlightText(conversation.lastMessage?.content || 'Chưa có tin nhắn', searchQuery)
                                    : (conversation.lastMessage?.content || 'Chưa có tin nhắn')
                            )}
                        </p>
                        {isGroup && (
                            <Badge variant="secondary" className="text-xs">
                                {(() => {
                                    const group = groups.find(g => g.id === conversation.id);
                                    console.log(`Group ${conversation.id} memberCount:`, group?.memberCount);
                                    return group?.memberCount || 0;
                                })()} thành viên
                            </Badge>
                        )}
                        {conversation.unreadCount > 0 && (
                            <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 text-xs">
                                {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                            </Badge>
                        )}
                    </div>
                </div>

                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </div>
        );
    };

    const renderContent = () => {
        // Filter data based on search query
        const filteredGroups = groups.filter(group =>
            searchQuery.trim() === '' ||
            group.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const filteredUsers = users.filter(user =>
            searchQuery.trim() === '' ||
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const filteredConversations = conversations.filter(conversation =>
            searchQuery.trim() === '' ||
            conversation.participants.some(participant =>
                participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                participant.email.toLowerCase().includes(searchQuery.toLowerCase())
            )
        );

        switch (currentView) {
            case 'conversations':
                if (searchQuery.trim() && filteredConversations.length === 0) {
                    return (
                        <div className="flex items-center justify-center p-8">
                            <div className="text-center">
                                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    Không tìm thấy cuộc trò chuyện
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Thử tìm kiếm với từ khóa khác
                                </p>
                            </div>
                        </div>
                    );
                }
                return filteredConversations.map(renderConversationItem);

            case 'direct':
                if (searchQuery.trim() && filteredUsers.length === 0) {
                    return (
                        <div className="flex items-center justify-center p-8">
                            <div className="text-center">
                                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    Không tìm thấy người dùng
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Thử tìm kiếm với từ khóa khác
                                </p>
                            </div>
                        </div>
                    );
                }
                return filteredUsers.map((user: UserType) => ({
                    id: user.id,
                    type: 'direct' as const,
                    participants: [user],
                    unreadCount: 0,
                    isActive: false,
                    lastMessage: {
                        id: 'temp',
                        content: user.email,
                        sender: user,
                        timestamp: new Date().toISOString(),
                        isRead: true,
                        type: 'text' as const
                    }
                })).map(renderConversationItem);

            case 'group':
                if (isLoading) {
                    return (
                        <div className="flex items-center justify-center p-8">
                            <div className="text-center">
                                <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                <p className="text-sm text-gray-500 dark:text-gray-400">Đang tải nhóm...</p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Đang lấy thông tin chi tiết...</p>
                            </div>
                        </div>
                    );
                }

                if (groups.length === 0) {
                    return (
                        <div className="flex items-center justify-center p-8">
                            <div className="text-center">
                                <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    Chưa có nhóm nào
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Bạn chưa tham gia hoặc tạo nhóm nào
                                </p>
                            </div>
                        </div>
                    );
                }

                if (searchQuery.trim() && filteredGroups.length === 0) {
                    return (
                        <div className="flex items-center justify-center p-8">
                            <div className="text-center">
                                <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    Không tìm thấy nhóm
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400">
                                    Thử tìm kiếm với từ khóa khác
                                </p>
                            </div>
                        </div>
                    );
                }

                console.log('Groups in sidebar:', groups);
                console.log('Filtered groups:', filteredGroups);

                return filteredGroups.map((group: Group) => {
                    console.log('Creating conversation for group:', group);
                    return {
                        id: group.id,
                        type: 'group' as const,
                        participants: [{
                            id: group.id,
                            name: group.name,
                            email: '',
                            avatar: group.avatar
                        }],
                        unreadCount: 0,
                        isActive: false,
                        lastMessage: group.lastMessage
                    };
                }).map(renderConversationItem);

            default:
                return null;
        }
    };

    return (
        <div className="h-full flex flex-col overflow-hidden">
            {renderNavigation()}
            {renderSearch()}

            <ScrollArea className="flex-1 overflow-hidden">
                <div className="space-y-1 p-1">
                    {renderContent()}
                </div>
            </ScrollArea>
        </div>
    );
}
