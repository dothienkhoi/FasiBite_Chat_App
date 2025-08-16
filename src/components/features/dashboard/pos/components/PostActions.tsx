"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Heart,
    MessageCircle,
    MoreVertical,
    Edit,
    Trash2,
    Shield,
    Clock,
    AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotificationStore } from "@/store/notificationStore";
import { PostNotifications } from "./NotificationCenter";
import { EditPostDialog } from "./EditPostDialog";
import type { Post } from "../hooks/usePostData";
import {
    getUserPermissions,
    canEditContent,
    canDeleteContent,
    getRoleDisplayName,
    getRoleColor,
    getAvailableActions,
} from "@/utils/permissions";
import type { UserRole, ContentItem } from "@/types/permissions.types";

interface PostActionsProps {
    post: Post;
    currentUserId: string;
    currentUserRole: UserRole;
    onLike: (postId: number) => void;
    onDelete: (postId: number) => void;
    onUpdate: (postId: number, updatedData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => Promise<void>;
    groupSettings?: any;
}

export function PostActions({
    post,
    currentUserId,
    currentUserRole,
    onLike,
    onDelete,
    onUpdate,
    groupSettings
}: PostActionsProps) {
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const { addNotification } = useNotificationStore();

    // Convert post to ContentItem format
    const contentItem: ContentItem = {
        id: post.id.toString(),
        authorId: post.author.id.toString(),
        authorRole: post.author.role as UserRole,
        createdAt: new Date(post.createdAt),
        updatedAt: undefined, // Post interface doesn't have updatedAt
        content: post.content,
        type: 'post',
        groupId: undefined, // Post interface doesn't have groupId
        isDeleted: false, // Post interface doesn't have isDeleted
        isEdited: false, // Post interface doesn't have isEdited
    };

    // Get user permissions
    const userPermissions = getUserPermissions(currentUserId, currentUserRole, undefined);

    // Check permissions
    const canEdit = canEditContent(userPermissions, contentItem, currentUserId, groupSettings);
    const canDelete = canDeleteContent(userPermissions, contentItem, currentUserId, groupSettings);
    const availableActions = getAvailableActions(userPermissions, contentItem, currentUserId, groupSettings);

    const handleAction = async (action: string) => {
        switch (action) {
            case "like":
                const wasLiked = post.isLiked;
                onLike(post.id);
                if (wasLiked) {
                    PostNotifications.postUnliked();
                } else {
                    PostNotifications.postLiked();
                }
                break;

            case "delete":
                if (!canDelete.allowed) {
                    addNotification({
                        title: "Không có quyền",
                        message: canDelete.reason || "Bạn không có quyền xóa bài viết này",
                        type: "error",
                    });
                    return;
                }

                const shouldDelete = window.confirm("Bạn có chắc muốn xóa bài viết này? Hành động này không thể hoàn tác.");

                if (shouldDelete) {
                    onDelete(post.id);
                    PostNotifications.postDeleted();
                }
                break;

            case "edit":
                if (!canEdit.allowed) {
                    addNotification({
                        title: "Không có quyền",
                        message: canEdit.reason || "Bạn không có quyền chỉnh sửa bài viết này",
                        type: "error",
                    });
                    return;
                }
                setIsEditDialogOpen(true);
                break;

            case "comment":
                // Comment functionality is now handled by CommentSection
                break;

            default:
                console.warn(`Unknown action: ${action}`);
        }
    };

    return (
        <div className="flex items-center justify-between pt-4">
            {/* Main Actions */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAction("like")}
                    className={cn(
                        "gap-2 transition-colors",
                        post.isLiked && "text-red-500 hover:text-red-600"
                    )}
                >
                    <Heart
                        className={cn(
                            "h-4 w-4",
                            post.isLiked && "fill-current"
                        )}
                    />
                    {post.likes}
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAction("comment")}
                    className="gap-2"
                >
                    <MessageCircle className="h-4 w-4" />
                    {post.comments}
                </Button>
            </div>

            {/* More Actions */}
            <div className="flex items-center gap-2">
                {/* Role Badge */}
                <div className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium",
                    getRoleColor(currentUserRole)
                )}>
                    {getRoleDisplayName(currentUserRole)}
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        {/* Permission Info */}
                        <div className="px-3 py-2 text-xs text-gray-500 border-b">
                            <div className="font-medium">Quyền hạn của bạn:</div>
                            <div className="mt-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <span>Chỉnh sửa:</span>
                                    <span className={canEdit.allowed ? "text-green-600" : "text-red-600"}>
                                        {canEdit.allowed ? "✓" : "✗"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span>Xóa:</span>
                                    <span className={canDelete.allowed ? "text-green-600" : "text-red-600"}>
                                        {canDelete.allowed ? "✓" : "✗"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Available Actions */}
                        {availableActions.length > 0 && (
                            <>
                                {availableActions.includes('edit') && (
                                    <DropdownMenuItem
                                        onClick={() => handleAction("edit")}
                                        className="cursor-pointer"
                                    >
                                        <Edit className="h-4 w-4 mr-2" />
                                        Chỉnh sửa
                                    </DropdownMenuItem>
                                )}

                                {availableActions.includes('delete') && (
                                    <DropdownMenuItem
                                        onClick={() => handleAction("delete")}
                                        className="text-red-600 cursor-pointer"
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Xóa bài viết
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator />
                            </>
                        )}

                        {/* Permission Warnings */}
                        {!canEdit.allowed && (
                            <DropdownMenuItem className="text-orange-600 cursor-not-allowed opacity-60">
                                <Clock className="h-4 w-4 mr-2" />
                                <div className="flex flex-col">
                                    <span>Không thể chỉnh sửa</span>
                                    <span className="text-xs">{canEdit.reason}</span>
                                </div>
                            </DropdownMenuItem>
                        )}

                        {!canDelete.allowed && (
                            <DropdownMenuItem className="text-red-600 cursor-not-allowed opacity-60">
                                <Shield className="h-4 w-4 mr-2" />
                                <div className="flex flex-col">
                                    <span>Không thể xóa</span>
                                    <span className="text-xs">{canDelete.reason}</span>
                                </div>
                            </DropdownMenuItem>
                        )}

                        {/* Help Section */}
                        <DropdownMenuSeparator />
                        <div className="px-3 py-2 text-xs text-gray-500">
                            <div className="font-medium mb-1">Hướng dẫn:</div>
                            <div className="space-y-1">
                                <div>• Thành viên: Chỉnh sửa/xóa bài viết của mình (24h)</div>
                                <div>• Điều hành viên: Quản lý tất cả bài viết</div>
                                <div>• Quản trị viên: Toàn quyền quản lý</div>
                            </div>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Edit Post Dialog */}
            <EditPostDialog
                post={post}
                isOpen={isEditDialogOpen}
                onClose={() => setIsEditDialogOpen(false)}
                onUpdatePost={onUpdate}
            />
        </div>
    );
}