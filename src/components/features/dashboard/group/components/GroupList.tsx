"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Grid3X3,
    List,
    Sparkles,
    Users,
    Clock,
    Star
} from "lucide-react";
import { Group } from "@/types/group";
import { GroupCard } from "./GroupCard";
import { toast } from "sonner";

interface GroupListProps {
    groups: Group[];
    isLoading?: boolean;
    error?: string | null;
    onJoinGroup?: (groupId: string) => void;
    onLeaveGroup?: (groupId: string) => void;
    onViewGroup?: (groupId: string) => void;
    onSettingsGroup?: (groupId: string) => void;
    variant?: 'explore' | 'my-groups';
    showFilters?: boolean;
    showSearch?: boolean;
    layout?: 'grid' | 'list';
}

export function GroupList({
    groups,
    isLoading = false,
    error = null,
    onJoinGroup,
    onLeaveGroup,
    onViewGroup,
    onSettingsGroup,
    variant = 'explore',
    showFilters = true,
    showSearch = true,
    layout = 'grid'
}: GroupListProps) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>(layout);
    const [filteredGroups, setFilteredGroups] = useState<Group[]>(Array.isArray(groups) ? groups : []);

    // Update filtered groups when groups change
    useEffect(() => {
        if (!Array.isArray(groups)) {
            setFilteredGroups([]);
            return;
        }
        setFilteredGroups(groups);
    }, [groups]);

    const handleJoinGroup = async (groupId: string) => {
        try {
            onJoinGroup?.(groupId);
            toast.success("Đã gửi yêu cầu tham gia nhóm!");
        } catch (error) {
            toast.error("Có lỗi xảy ra khi tham gia nhóm");
        }
    };

    const handleLeaveGroup = async (groupId: string) => {
        try {
            onLeaveGroup?.(groupId);
            toast.success("Đã rời khỏi nhóm!");
        } catch (error) {
            toast.error("Có lỗi xảy ra khi rời nhóm");
        }
    };

    const getStats = () => {
        const total = Array.isArray(groups) ? groups.length : 0;
        const publicGroups = Array.isArray(groups) ? groups.filter(g => g.groupType === 1).length : 0;
        const privateGroups = Array.isArray(groups) ? groups.filter(g => g.groupType === 0).length : 0;
        const joinedGroups = Array.isArray(groups) ? groups.filter(g => g.isJoined).length : 0;

        return { total, publicGroups, privateGroups, joinedGroups };
    };

    const stats = getStats();

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center space-y-4 sm:space-y-6 p-6 sm:p-8 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl sm:rounded-2xl blur-sm opacity-30" />
                        <div className="relative w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                            <span className="text-white text-xl sm:text-2xl">⚠️</span>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                            Có lỗi xảy ra
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-4">{error}</p>
                        <Button onClick={() => window.location.reload()} className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg text-sm">
                            Thử lại
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 sm:space-y-8">
            {/* Header with Stats */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg sm:rounded-xl blur-sm opacity-30" />
                            <div className="relative w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
                                {variant === 'explore' ? (
                                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                                ) : (
                                    <Users className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                                )}
                            </div>
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 dark:from-slate-100 dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent">
                                {variant === 'explore' ? 'Khám phá nhóm' : 'Nhóm của tôi'}
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                                {variant === 'explore'
                                    ? 'Tìm và tham gia các nhóm thú vị ✨'
                                    : 'Quản lý các nhóm bạn đã tham gia 💫'
                                }
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-4">
                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-lg sm:rounded-xl p-1 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                        <Button
                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className={`h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-md sm:rounded-lg transition-all duration-300 ${viewMode === 'grid'
                                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                        >
                            <Grid3X3 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className={`h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-md sm:rounded-lg transition-all duration-300 ${viewMode === 'list'
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                        >
                            <List className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {[...Array(6)].map((_, index) => (
                        <div key={index} className="animate-pulse">
                            <div className="bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 h-40 sm:h-48 rounded-xl sm:rounded-2xl mb-3 sm:mb-4 shadow-lg" />
                            <div className="space-y-2 sm:space-y-3">
                                <div className="bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 h-3 sm:h-4 rounded-lg w-3/4" />
                                <div className="bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 h-2 sm:h-3 rounded-lg w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Groups Grid/List */}
            {!isLoading && (
                <>
                    {filteredGroups.length === 0 ? (
                        <div className="flex items-center justify-center h-80 sm:h-96">
                            <div className="text-center space-y-4 sm:space-y-6 p-8 sm:p-12 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-2xl sm:rounded-3xl border border-slate-200/50 dark:border-slate-700/50 shadow-xl max-w-sm sm:max-w-md">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl sm:rounded-3xl blur-xl opacity-20" />
                                    <div className="relative w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl sm:rounded-3xl flex items-center justify-center shadow-2xl">
                                        <span className="text-white text-2xl sm:text-4xl">🔍</span>
                                    </div>
                                </div>
                                <div className="space-y-2 sm:space-y-3">
                                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                                        Không tìm thấy nhóm nào
                                    </h3>
                                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                                        {variant === 'explore'
                                            ? 'Chưa có nhóm nào được tạo. Hãy là người đầu tiên tạo nhóm để bắt đầu cộng đồng! 🌟'
                                            : 'Bạn chưa tham gia nhóm nào. Hãy khám phá và tham gia các nhóm thú vị! ✨'
                                        }
                                    </p>
                                </div>
                                {variant === 'explore' && (
                                    <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                                        <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                                        <span>Hãy quay lại sau để xem các nhóm mới</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className={
                            viewMode === 'grid'
                                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
                                : 'space-y-3 sm:space-y-4'
                        }>
                            {filteredGroups.map((group) => (
                                <GroupCard
                                    key={group.groupId}
                                    group={group}
                                    variant={viewMode === 'list' ? 'compact' : 'default'}
                                    onJoin={handleJoinGroup}
                                    onLeave={handleLeaveGroup}
                                    onView={onViewGroup}
                                    onSettings={onSettingsGroup}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
