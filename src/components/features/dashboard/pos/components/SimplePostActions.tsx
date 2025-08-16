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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
    Heart,
    MessageCircle,
    MoreVertical,
    Edit,
    Trash2,
    Lock,
    User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotificationStore } from "@/store/notificationStore";
import { EditPostDialog } from "./EditPostDialog";
import type { Post } from "../hooks/usePostData";
import { toast } from "sonner";

interface SimplePostActionsProps {
    post: Post;
    currentUserId?: string;
    onLike: (postId: number) => void;
    onDelete: (postId: number) => void;
    onUpdate: (postId: number, updatedData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => Promise<void>;
}

export function SimplePostActions({
    post,
    currentUserId,
    onLike,
    onDelete,
    onUpdate,
}: SimplePostActionsProps) {
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const { addNotification } = useNotificationStore();

    // Check if current user is the author of the post
    const isAuthor = post.isMine ||
        post.author.id === parseInt(currentUserId || "0") ||
        post.author.id.toString() === currentUserId;

    const handleLike = () => {
        const wasLiked = post.isLiked;
        onLike(post.id);

        if (wasLiked) {
            toast.success("Đã bỏ thích bài viết");
            addNotification({
                title: "💙 Đã bỏ thích",
                message: "Bạn đã bỏ thích bài viết này",
                type: "info",
                icon: "👍",
            });
        } else {
            toast.success("Đã thích bài viết!");
            addNotification({
                title: "❤️ Đã thích bài viết",
                message: "Bạn đã thích bài viết này",
                type: "success",
                icon: "👍",
            });
        }
    };

    const handleEdit = () => {
        if (!isAuthor) {
            toast.error("Chỉ tác giả mới có thể chỉnh sửa bài viết");
            addNotification({
                title: "🚫 Không có quyền",
                message: "Bạn chỉ có thể chỉnh sửa bài viết do mình tạo",
                type: "error",
                icon: "⛔",
            });
            return;
        }
        setIsEditDialogOpen(true);
    };

    const handleDelete = () => {
        if (!isAuthor) {
            toast.error("Chỉ tác giả mới có thể xóa bài viết");
            addNotification({
                title: "🚫 Không có quyền",
                message: "Bạn chỉ có thể xóa bài viết do mình tạo",
                type: "error",
                icon: "⛔",
            });
            return;
        }

        setShowDeleteDialog(true);
    };

    const confirmDelete = () => {
        onDelete(post.id);
        toast.success("Đã xóa bài viết thành công");
        addNotification({
            title: "🗑️ Đã xóa bài viết",
            message: "Bài viết của bạn đã được xóa thành công",
            type: "success",
            icon: "✅",
        });
        setShowDeleteDialog(false);
    };

    return (
        <div className="flex items-center justify-between pt-4">
            {/* Main Actions - Always Available */}
            <div className="flex items-center gap-1">
                {/* Like Button - Everyone can like */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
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

                {/* Comment Button - Everyone can comment */}
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                >
                    <MessageCircle className="h-4 w-4" />
                    {post.comments}
                </Button>
            </div>

            {/* More Actions Dropdown */}
            <div className="flex items-center gap-2">
                {/* Author Badge */}
                {isAuthor && (
                    <div className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300 flex items-center gap-1">
                        <User className="h-3 w-3" />
                        Tác giả
                    </div>
                )}

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                        {/* Enhanced Permission Status */}
                        <div className="p-2 border-b border-slate-200/50 dark:border-slate-700/50">
                            <div className="flex items-center gap-1.5 mb-2">
                                <div className="p-1 rounded-md bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md">
                                    <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                                        Quyền hạn của bạn:
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Quản lý quyền truy cập và thao tác
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center justify-between p-1.5 rounded-md bg-green-50/50 dark:bg-green-950/20 border border-green-200/50 dark:border-green-800/50">
                                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">Tim bài viết:</span>
                                    <span className="text-green-600 dark:text-green-400 font-bold flex items-center gap-0.5 text-xs">
                                        <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        Được phép
                                    </span>
                                </div>

                                <div className={`flex items-center justify-between p-1.5 rounded-md border ${isAuthor ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200/50 dark:border-green-800/50' : 'bg-red-50/50 dark:bg-red-950/20 border-red-200/50 dark:border-red-800/50'}`}>
                                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">Chỉnh sửa:</span>
                                    <span className={`font-bold flex items-center gap-0.5 text-xs ${isAuthor ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {isAuthor ? (
                                            <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                        {isAuthor ? "Được phép" : "Không được phép"}
                                    </span>
                                </div>
                                <div className={`flex items-center justify-between p-1.5 rounded-md border ${isAuthor ? 'bg-green-50/50 dark:bg-green-950/20 border-green-200/50 dark:border-green-800/50' : 'bg-red-50/50 dark:bg-red-950/20 border-red-200/50 dark:border-red-800/50'}`}>
                                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">Xóa bài viết:</span>
                                    <span className={`font-bold flex items-center gap-0.5 text-xs ${isAuthor ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {isAuthor ? (
                                            <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                        {isAuthor ? "Được phép" : "Không được phép"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Author Actions */}
                        {isAuthor ? (
                            <>
                                <DropdownMenuItem
                                    onClick={handleEdit}
                                    className="cursor-pointer"
                                >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Chỉnh sửa bài viết
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={handleDelete}
                                    className="text-red-600 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Xóa bài viết
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />
                            </>
                        ) : (
                            <>
                                {/* Restricted Actions for Non-Authors */}
                                <DropdownMenuItem
                                    className="text-gray-400 cursor-not-allowed opacity-60"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    <Lock className="h-4 w-4 mr-2" />
                                    <div className="flex flex-col">
                                        <span>Chỉnh sửa bài viết</span>
                                        <span className="text-xs">Chỉ tác giả mới có thể chỉnh sửa</span>
                                    </div>
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    className="text-gray-400 cursor-not-allowed opacity-60"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    <Lock className="h-4 w-4 mr-2" />
                                    <div className="flex flex-col">
                                        <span>Xóa bài viết</span>
                                        <span className="text-xs">Chỉ tác giả mới có thể xóa</span>
                                    </div>
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />
                            </>
                        )}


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

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
                onConfirm={confirmDelete}
                title="Xóa bài viết"
                description="Bạn có chắc chắn muốn xóa bài viết này? Tất cả bình luận và tương tác sẽ bị mất vĩnh viễn. Hành động này không thể hoàn tác."
                confirmText="Xóa bài viết"
                cancelText="Hủy"
                type="danger"
                icon="trash"
            />
        </div>
    );
}
