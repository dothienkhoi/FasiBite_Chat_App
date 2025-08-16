"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { GroupChatPage } from "@/components/features/dashboard/group/components/GroupChatPage";
import { Group } from "@/types/group";
import { useGroupOperations } from "@/hooks/useGroupOperations";
import { toast } from "sonner";

export default function GroupChatRoute() {
    const params = useParams();
    const groupId = params.groupId as string;
    const [group, setGroup] = useState<Group | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const { getGroupById } = useGroupOperations();

    useEffect(() => {
        if (groupId) {
            loadGroupDetails();
        }
    }, [groupId]);

    const loadGroupDetails = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await getGroupById(groupId);
            if (result && result.success && result.data) {
                // Transform API response to Group format
                const transformedGroup: Group = {
                    groupId: result.data.groupId,
                    groupName: result.data.groupName,
                    description: result.data.description || '',
                    groupType: result.data.groupType || 1,
                    memberCount: result.data.memberCount || 0,
                    isJoined: result.data.isJoined || false,
                    isCreated: result.data.isCreated || false,
                    members: result.data.members || [],
                    tags: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    groupAvatarUrl: result.data.groupAvatarUrl || '',
                    coverImage: ''
                };
                setGroup(transformedGroup);
            } else {
                setError('Không thể tải thông tin nhóm');
            }
        } catch (error) {
            console.error('Error loading group details:', error);
            setError('Có lỗi xảy ra khi tải thông tin nhóm');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="text-slate-600 dark:text-slate-400">Đang tải thông tin nhóm...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4 p-8 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                    <div className="text-red-500 text-4xl">⚠️</div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Có lỗi xảy ra
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">{error}</p>
                    <button
                        onClick={() => window.history.back()}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Quay lại
                    </button>
                </div>
            </div>
        );
    }

    if (!group) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4">
                    <div className="text-slate-500 text-4xl">🔍</div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Không tìm thấy nhóm
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                        Nhóm bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.
                    </p>
                    <button
                        onClick={() => window.history.back()}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Quay lại
                    </button>
                </div>
            </div>
        );
    }

    return <GroupChatPage groupId={groupId} />;
}
