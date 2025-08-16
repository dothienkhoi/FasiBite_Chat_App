"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, X } from "lucide-react";
import type { CreateCommentData } from "@/types/comment.types";
import { cn } from "@/lib/utils";

interface CommentFormProps {
    postId: number;
    onSubmit: (data: CreateCommentData) => Promise<void>;
    onCancel: () => void;
    placeholder?: string;
    compact?: boolean;
}

export function CommentForm({
    postId,
    onSubmit,
    onCancel,
    placeholder = "Viết bình luận...",
    compact = false
}: CommentFormProps) {
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        const trimmedContent = content.trim();
        if (!trimmedContent) {
            toast.error("Vui lòng nhập nội dung bình luận!");
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                content: trimmedContent,
                postId
            });
            setContent("");
        } catch (error) {
            console.error('Error submitting comment:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            handleSubmit();
        }
        if (e.key === "Escape") {
            onCancel();
        }
    };

    return (
        <div className={cn("space-y-2", compact && "space-y-1")}>
            <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className={cn(
                    "resize-none border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-400",
                    compact ? "min-h-[60px]" : "min-h-[80px]"
                )}
                disabled={isSubmitting}
            />

            <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                    Ctrl+Enter để gửi, Esc để hủy
                </p>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        <X className="h-4 w-4 mr-1" />
                        Hủy
                    </Button>

                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isSubmitting || !content.trim()}
                        className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                    >
                        <Send className="h-4 w-4 mr-1" />
                        {isSubmitting ? "Đang gửi..." : "Gửi"}
                    </Button>
                </div>
            </div>
        </div>
    );
}



 
 
 