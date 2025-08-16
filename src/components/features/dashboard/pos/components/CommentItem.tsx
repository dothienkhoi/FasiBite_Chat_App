"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Reply, Trash2 } from "lucide-react";
import { CommentForm } from "./CommentForm";
import { useNotificationStore } from "@/store/notificationStore";
import { PostNotifications } from "./NotificationCenter";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Comment } from "@/types/comment.types";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

interface CommentItemProps {
    comment: Comment;
    onLike: (commentId: number) => void;
    onDelete: (commentId: number) => void;
    onReply: (content: string) => Promise<void>;
    depth?: number;
}

export function CommentItem({
    comment,
    onLike,
    onDelete,
    onReply,
    depth = 0
}: CommentItemProps) {
    const { user } = useAuthStore();
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const handleDelete = async () => {
        setShowDeleteDialog(true);
    };

    const confirmDelete = () => {
        onDelete(comment.id);
        PostNotifications.commentDeleted();
        setShowDeleteDialog(false);
    };

    const handleReply = async (content: string) => {
        await onReply(content);
        setShowReplyForm(false);
    };

    return (
        <div className={cn("space-y-2", depth > 0 && "ml-8 pl-4 border-l-2 border-blue-200 dark:border-blue-700")}>
            <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 via-slate-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 border border-white/20 overflow-hidden">
                    {(() => {
                        const isMyComment = comment.isMine || comment.author.id === user?.id;
                        const avatarSrc = isMyComment && user?.avatarUrl ? user.avatarUrl : comment.author.avatar;
                        const displayName = isMyComment && user?.fullName ? user.fullName : comment.author.name;

                        if (avatarSrc?.startsWith('data:') || avatarSrc?.startsWith('http')) {
                            return (
                                <img
                                    src={avatarSrc}
                                    alt={`${displayName} avatar`}
                                    className="w-full h-full object-cover rounded-full"
                                />
                            );
                        } else {
                            return (
                                <span className="text-white text-sm font-semibold">
                                    {avatarSrc || displayName?.charAt(0)?.toUpperCase() || "U"}
                                </span>
                            );
                        }
                    })()}
                </div>

                {/* Comment Content */}
                <div className="flex-1 min-w-0">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                            {depth > 0 && (
                                <span className="text-xs text-blue-500 dark:text-blue-400">↳</span>
                            )}
                            <span className="font-semibold text-sm text-gray-900 dark:text-white">
                                {(comment.isMine || comment.author.id === user?.id) && user?.fullName ? user.fullName : comment.author.name}
                            </span>
                            <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-full">
                                {comment.author.role}
                            </span>
                            <span className="text-xs text-gray-500">
                                {comment.createdAt}
                            </span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                            {comment.content}
                        </p>
                    </div>

                    {/* Comment Actions */}
                    <div className="flex items-center gap-2 mt-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                const wasLiked = comment.isLiked;
                                onLike(comment.id);
                                if (wasLiked) {
                                    PostNotifications.commentUnliked();
                                } else {
                                    PostNotifications.commentLiked();
                                }
                            }}
                            className={cn(
                                "h-auto p-1 text-xs",
                                comment.isLiked && "text-red-500 hover:text-red-600"
                            )}
                        >
                            <Heart
                                className={cn(
                                    "h-3 w-3 mr-1",
                                    comment.isLiked && "fill-current"
                                )}
                            />
                            {comment.likes > 0 && comment.likes}
                        </Button>

                        {depth < 2 && ( // Limit reply depth
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowReplyForm(!showReplyForm)}
                                className="h-auto p-1 text-xs text-gray-500 hover:text-gray-700"
                            >
                                <Reply className="h-3 w-3 mr-1" />
                                Trả lời
                            </Button>
                        )}

                        {comment.isMine && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleDelete}
                                className="h-auto p-1 text-xs text-gray-500 hover:text-red-600"
                            >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Xóa
                            </Button>
                        )}
                    </div>

                    {/* Reply Form */}
                    {showReplyForm && (
                        <div className="mt-2">
                            <CommentForm
                                postId={comment.postId}
                                onSubmit={({ content }) => handleReply(content)}
                                onCancel={() => setShowReplyForm(false)}
                                placeholder={`Trả lời ${(comment.isMine || comment.author.id === user?.id) && user?.fullName ? user.fullName : comment.author.name}...`}
                                compact
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
                <div className="space-y-2">
                    {comment.replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            onLike={onLike}
                            onDelete={onDelete}
                            onReply={onReply}
                            depth={depth + 1}
                        />
                    ))}
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
                onConfirm={confirmDelete}
                title="Xóa bình luận"
                description="Bạn có chắc chắn muốn xóa bình luận này? Hành động này không thể hoàn tác."
                confirmText="Xóa bình luận"
                cancelText="Hủy"
                type="danger"
                icon="trash"
            />
        </div>
    );
}








