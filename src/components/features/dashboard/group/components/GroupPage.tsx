"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Plus,
    Users,
    Sparkles,
    Search,
    Heart
} from "lucide-react";
import { Group } from "@/types/group";
import { GroupList } from "./GroupList";
import { CreateGroupDialog } from "./CreateGroupDialog";
import { useGroupOperations } from "@/hooks/useGroupOperations";
import { toast } from "sonner";

export function GroupPage() {
    const [activeTab, setActiveTab] = useState<'explore' | 'my-groups'>('explore');
    const [exploreGroups, setExploreGroups] = useState<Group[]>([]);
    const [myGroups, setMyGroups] = useState<Group[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const {
        getPublicGroups,
        getGroups,
        joinGroup,
        leaveGroup
    } = useGroupOperations();

    // Load groups based on active tab
    useEffect(() => {
        loadGroups();
    }, [activeTab]);

    // Test API call for debugging
    useEffect(() => {
        const testApiCall = async () => {
            try {
                console.log('=== TESTING API CALLS ===');

                // Test getPublicGroups
                console.log('Testing getPublicGroups...');
                const publicResult = await getPublicGroups();
                console.log('Public groups raw result:', publicResult);

                // Test getGroups
                console.log('Testing getGroups...');
                const myResult = await getGroups();
                console.log('My groups raw result:', myResult);

                // Test getGroupById for first group if available
                if (myResult && myResult.length > 0) {
                    console.log('Testing getGroupById for first group...');
                    const firstGroup = myResult[0];
                    const firstGroupId = firstGroup?.data?.groupId;
                    if (firstGroupId) {
                        const { getGroupById } = useGroupOperations();
                        const detailResult = await getGroupById(firstGroupId);
                        console.log('Group detail result:', detailResult);
                    }
                }

                console.log('=== END API TESTING ===');
            } catch (error) {
                console.error('API test error:', error);
            }
        };

        testApiCall();
    }, []);

    const loadGroups = async () => {
        setIsLoading(true);
        setError(null);

        try {
            if (activeTab === 'explore') {
                const result = await getPublicGroups();
                console.log('Public groups API result:', result);
                if (result && result.success && result.data) {
                    console.log('Public groups items:', result.data.items);
                    // Transform API response to Group format
                    const transformedGroups: Group[] = result.data.items.map((item: any) => {
                        console.log('Processing public group item:', item);
                        // Calculate member count from members array if available
                        const memberCount = item.members ? item.members.length : (item.memberCount || 0);
                        return {
                            groupId: item.groupId,
                            groupName: item.groupName,
                            description: item.description || '',
                            groupType: item.groupType || 1,
                            memberCount: memberCount,
                            isJoined: false, // Public groups are not joined by default
                            isCreated: false,
                            members: item.members || [],
                            tags: [],
                            createdAt: item.createdAt || item.createdDate || new Date().toISOString(),
                            updatedAt: item.updatedAt || item.updatedDate || new Date().toISOString(),
                            groupAvatarUrl: item.groupAvatarUrl || '',
                            coverImage: item.coverImage || ''
                        };
                    });
                    console.log('Transformed public groups:', transformedGroups);
                    setExploreGroups(transformedGroups);
                } else {
                    console.log('No public groups data, using fallback');
                    // Fallback data for testing
                    const fallbackGroups: Group[] = [
                        {
                            groupId: '1',
                            groupName: 'Seeded Group',
                            description: 'A sample public group for testing',
                            groupType: 1,
                            memberCount: 5,
                            isJoined: false,
                            isCreated: false,
                            members: [
                                { userId: '1', fullName: 'User 1', role: 1 },
                                { userId: '2', fullName: 'User 2', role: 1 },
                                { userId: '3', fullName: 'User 3', role: 1 },
                                { userId: '4', fullName: 'User 4', role: 1 },
                                { userId: '5', fullName: 'User 5', role: 1 }
                            ],
                            tags: ['sample', 'test'],
                            createdAt: '2024-01-15T10:30:00Z',
                            updatedAt: '2024-01-15T10:30:00Z',
                            groupAvatarUrl: '',
                            coverImage: ''
                        }
                    ];
                    setExploreGroups(fallbackGroups);
                }
            } else {
                const result = await getGroups();
                console.log('My groups API result:', result);
                if (result && Array.isArray(result)) {
                    console.log('My groups items:', result);
                    // Transform API response to Group format
                    const transformedGroups: Group[] = result.map((item: any) => {
                        console.log('Processing my group item:', item);
                        // Calculate member count from members array if available
                        const members = item.data?.members || item.members || [];
                        const memberCount = members.length > 0 ? members.length : (item.data?.memberCount || item.memberCount || 0);
                        return {
                            groupId: item.data?.groupId || item.groupId,
                            groupName: item.data?.groupName || item.groupName,
                            description: item.data?.description || item.description || '',
                            groupType: item.data?.groupType || item.groupType || 1,
                            memberCount: memberCount,
                            isJoined: true, // My groups are joined by default
                            isCreated: item.data?.isCreated || item.isCreated || true, // Default to true for user's groups
                            members: members,
                            tags: item.data?.tags || item.tags || [],
                            createdAt: item.data?.createdAt || item.createdAt || item.createdDate || new Date().toISOString(),
                            updatedAt: item.data?.updatedAt || item.updatedAt || item.updatedDate || new Date().toISOString(),
                            groupAvatarUrl: item.data?.groupAvatarUrl || item.groupAvatarUrl || '',
                            coverImage: item.data?.coverImage || item.coverImage || ''
                        };
                    });
                    console.log('Transformed my groups:', transformedGroups);
                    setMyGroups(transformedGroups);
                } else {
                    console.log('No my groups data, using fallback');
                    // Fallback data for testing
                    const fallbackGroups: Group[] = [
                        {
                            groupId: '2',
                            groupName: 'haha',
                            description: 'string',
                            groupType: 1,
                            memberCount: 3,
                            isJoined: true,
                            isCreated: true,
                            members: [
                                { userId: '1', fullName: 'User 1', role: 1 },
                                { userId: '2', fullName: 'User 2', role: 1 },
                                { userId: '3', fullName: 'User 3', role: 1 }
                            ],
                            tags: ['fun', 'chat'],
                            createdAt: '2024-01-20T14:45:00Z',
                            updatedAt: '2024-01-20T14:45:00Z',
                            groupAvatarUrl: '',
                            coverImage: ''
                        },
                        {
                            groupId: '3',
                            groupName: 'ds',
                            description: 'Another test group',
                            groupType: 1,
                            memberCount: 2,
                            isJoined: true,
                            isCreated: true,
                            members: [
                                { userId: '1', fullName: 'User 1', role: 1 },
                                { userId: '2', fullName: 'User 2', role: 1 }
                            ],
                            tags: ['test'],
                            createdAt: '2024-01-18T09:15:00Z',
                            updatedAt: '2024-01-18T09:15:00Z',
                            groupAvatarUrl: '',
                            coverImage: ''
                        }
                    ];
                    setMyGroups(fallbackGroups);
                }
            }
        } catch (error) {
            console.error('Error loading groups:', error);
            setError('Có lỗi xảy ra khi tải dữ liệu');
        } finally {
            setIsLoading(false);
        }
    };

    const handleJoinGroup = async (groupId: string) => {
        try {
            const result = await joinGroup(groupId);
            if (result && result.success) {
                // Update the group in explore list
                setExploreGroups(prev => prev.map(group =>
                    group.groupId === groupId
                        ? { ...group, isJoined: true }
                        : group
                ));
                toast.success('Đã tham gia nhóm thành công!');
            } else {
                toast.error(result?.message || 'Không thể tham gia nhóm');
            }
        } catch (error) {
            console.error('Error joining group:', error);
            toast.error('Có lỗi xảy ra khi tham gia nhóm');
        }
    };

    const handleLeaveGroup = async (groupId: string) => {
        try {
            const result = await leaveGroup(groupId);
            if (result && result.success) {
                // Remove from my groups and update explore list
                setMyGroups(prev => prev.filter(group => group.groupId !== groupId));
                setExploreGroups(prev => prev.map(group =>
                    group.groupId === groupId
                        ? { ...group, isJoined: false }
                        : group
                ));
                toast.success('Đã rời khỏi nhóm thành công!');
            } else {
                toast.error(result?.message || 'Không thể rời khỏi nhóm');
            }
        } catch (error) {
            console.error('Error leaving group:', error);
            toast.error('Có lỗi xảy ra khi rời khỏi nhóm');
        }
    };

    const handleViewGroup = (groupId: string) => {
        // Navigate to group chat
        window.location.href = `/dashboard/groups/${groupId}`;
    };

    const handleSettingsGroup = (groupId: string) => {
        // Navigate to group settings
        window.location.href = `/dashboard/groups/${groupId}/settings`;
    };

    const handleCreateSuccess = async (newGroup?: Group) => {
        // If we have the new group data, add it to the top of my groups
        if (newGroup) {
            setMyGroups(prev => [newGroup, ...prev]);
        } else {
            // Otherwise, reload the groups to get the latest data
            await loadGroups();
        }

        // Switch to my groups tab to show the newly created group
        setActiveTab('my-groups');

        toast.success('Tạo nhóm thành công! Nhóm mới đã được thêm vào danh sách của bạn.');
    };

    // Filter groups based on search query
    const filteredExploreGroups = exploreGroups.filter(group =>
        group.groupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredMyGroups = myGroups.filter(group =>
        group.groupName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
            {/* Decorative Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-400/10 to-purple-600/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-pink-400/10 to-rose-600/10 rounded-full blur-3xl animate-pulse delay-1000" />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-cyan-400/5 to-blue-600/5 rounded-full blur-3xl animate-pulse delay-500" />
            </div>

            {/* Header */}
            <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-sm opacity-30" />
                                    <div className="relative w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                                        <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 dark:from-slate-100 dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent">
                                        Nhóm
                                    </h1>
                                    <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-400 mt-1">
                                        Khám phá và tham gia các cộng đồng thú vị ✨
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                            {/* Quick Stats */}
                            <div className="hidden md:flex items-center gap-4 sm:gap-6 p-3 sm:p-4 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {exploreGroups.length} nhóm khám phá
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse delay-300" />
                                    <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {myGroups.length} nhóm của tôi
                                    </span>
                                </div>
                            </div>

                            {/* Create Group Button */}
                            <CreateGroupDialog onSuccess={handleCreateSuccess} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="space-y-6 sm:space-y-8">
                    {/* Tab Navigation */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <TabsList className="grid w-full max-w-md grid-cols-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-1 sm:p-2 rounded-xl sm:rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                            <TabsTrigger
                                value="explore"
                                className="flex items-center gap-2 sm:gap-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg sm:rounded-xl transition-all duration-300 text-xs sm:text-sm"
                            >
                                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="font-semibold">Khám phá</span>
                                <Badge variant="secondary" className="ml-1 text-xs bg-white/20 text-white border-0">
                                    {exploreGroups.length}
                                </Badge>
                            </TabsTrigger>
                            <TabsTrigger
                                value="my-groups"
                                className="flex items-center gap-2 sm:gap-3 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg sm:rounded-xl transition-all duration-300 text-xs sm:text-sm"
                            >
                                <Heart className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="font-semibold">Nhóm của tôi</span>
                                <Badge variant="secondary" className="ml-1 text-xs bg-white/20 text-white border-0">
                                    {myGroups.length}
                                </Badge>
                            </TabsTrigger>
                        </TabsList>

                        {/* Search Bar */}
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Tìm kiếm ..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 focus:border-purple-500 focus:ring-purple-500 shadow-lg"
                            />
                        </div>
                    </div>

                    {/* Tab Content */}
                    <TabsContent value="explore" className="space-y-6">
                        <GroupList
                            groups={filteredExploreGroups}
                            isLoading={isLoading && activeTab === 'explore'}
                            error={error && activeTab === 'explore' ? error : null}
                            onJoinGroup={handleJoinGroup}
                            onViewGroup={handleViewGroup}
                            onSettingsGroup={handleSettingsGroup}
                            variant="explore"
                            showFilters={false}
                            showSearch={false}
                            layout="grid"
                        />
                    </TabsContent>

                    <TabsContent value="my-groups" className="space-y-6">
                        <GroupList
                            groups={filteredMyGroups}
                            isLoading={isLoading && activeTab === 'my-groups'}
                            error={error && activeTab === 'my-groups' ? error : null}
                            onLeaveGroup={handleLeaveGroup}
                            onViewGroup={handleViewGroup}
                            onSettingsGroup={handleSettingsGroup}
                            variant="my-groups"
                            showFilters={false}
                            showSearch={false}
                            layout="grid"
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
