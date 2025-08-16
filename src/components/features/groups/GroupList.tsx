"use client";

import { useState, useEffect } from "react";
import { GroupCard } from "./GroupCard";
import { cn } from "@/lib/utils";

interface Group {
    id: string;
    name: string;
    description: string;
    avatar: string;
    memberCount: number;
    isJoined: boolean;
    category: string;
    lastActivity: string;
    tags: string[];
}

interface GroupListProps {
    viewMode: "grid" | "list";
    searchQuery: string;
}

export function GroupList({ viewMode, searchQuery }: GroupListProps) {
    const [groups, setGroups] = useState<Group[]>([]);
    const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // TODO: Gọi API để lấy danh sách nhóm
        // fetchGroups().then(data => {
        //     setGroups(data);
        //     setLoading(false);
        // });
        setLoading(false);
    }, []);

    useEffect(() => {
        if (searchQuery.trim() === "") {
            setFilteredGroups(groups);
        } else {
            const filtered = groups.filter(group =>
                group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
            );
            setFilteredGroups(filtered);
        }
    }, [searchQuery, groups]);

    const handleJoinGroup = (groupId: string) => {
        // TODO: Gọi API để tham gia/rời nhóm
        // toggleGroupMembership(groupId).then(() => {
        //     // Cập nhật state sau khi API thành công
        // });

        setGroups(prev => prev.map(group =>
            group.id === groupId ? { ...group, isJoined: !group.isJoined } : group
        ));
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 mx-auto mb-2 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Đang tải danh sách nhóm...
                    </p>
                </div>
            </div>
        );
    }

    if (filteredGroups.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-3 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {searchQuery ? 'Không tìm thấy nhóm nào' : 'Chưa có nhóm nào'}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {searchQuery ? 'Thử thay đổi từ khóa tìm kiếm hoặc tạo nhóm mới' : 'Hãy tạo nhóm đầu tiên để bắt đầu'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            "space-y-4",
            viewMode === "grid" && "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        )}>
            {filteredGroups.map((group) => (
                <GroupCard
                    key={group.id}
                    group={group}
                    viewMode={viewMode}
                    onJoinToggle={handleJoinGroup}
                />
            ))}
        </div>
    );
}
