"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CommentItem } from "./CommentItem";
import { CommentForm } from "./CommentForm";
import { MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import type { Comment, CreateCommentData } from "@/types/comment.types";
import { cn } from "@/lib/utils";
import { PostNotifications } from "./NotificationCenter";

interface CommentSectionProps {
    postId: number;
    comments: Comment[];
    commentCount: number;
    onAddComment: (data: CreateCommentData) => Promise<void>;
    onLikeComment: (commentId: number) => void;
    onDeleteComment: (commentId: number) => void;
}

export function CommentSection({
    postId,
    comments,
    commentCount,
    onAddComment,
    onLikeComment,
    onDeleteComment
}: CommentSectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showCommentForm, setShowCommentForm] = useState(false);

    const handleAddComment = async (data: CreateCommentData) => {
        try {
            await onAddComment(data);
            setShowCommentForm(false);
            setIsExpanded(true); // Expand to show the new comment
            PostNotifications.commentAdded();
        } catch (error) {
            PostNotifications.commentAddError();
        }
    };

    if (commentCount === 0 && !showCommentForm) {
        return (
            <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCommentForm(true)}
                    className="w-full"
                >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Thêm bình luận
                </Button>
            </div>
        );
    }

    return (
        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
            {/* Comment Toggle */}
            {commentCount > 0 && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-2"
                >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    {commentCount} bình luận
                    {isExpanded ? (
                        <ChevronUp className="h-4 w-4 ml-2" />
                    ) : (
                        <ChevronDown className="h-4 w-4 ml-2" />
                    )}
                </Button>
            )}

            {/* Comments List */}
            {isExpanded && (
                <div className="space-y-3 mb-3">
                    {comments.map((comment) => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            onLike={onLikeComment}
                            onDelete={onDeleteComment}
                            onReply={(content) =>
                                onAddComment({
                                    content,
                                    postId,
                                    parentId: comment.id
                                })
                            }
                        />
                    ))}
                </div>
            )}

            {/* Add Comment Form */}
            {(isExpanded || showCommentForm) && (
                <CommentForm
                    postId={postId}
                    onSubmit={handleAddComment}
                    onCancel={() => setShowCommentForm(false)}
                    placeholder="Viết bình luận..."
                />
            )}

            {/* Add Comment Button (when collapsed) */}
            {!isExpanded && !showCommentForm && commentCount > 0 && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCommentForm(true)}
                    className="w-full mt-2"
                >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Thêm bình luận
                </Button>
            )}
        </div>
    );
}





