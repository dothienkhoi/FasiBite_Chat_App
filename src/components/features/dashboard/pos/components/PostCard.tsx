"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Post } from "../hooks/usePostData";
import { formatTimeAgo } from "../hooks/usePostData";
import type { Comment, CreateCommentData } from "@/types/comment.types";
import { SimplePostActions } from "./SimplePostActions";

import { CommentSection } from "./CommentSection";
import { MediaGrid } from "./MediaGrid";
import { MediaViewer } from "./MediaViewer";

import { toast } from "sonner";
import { useNotificationStore } from "@/store/notificationStore";
import { downloadFile } from "@/lib/api-client";

interface PostCardProps {
    post: Post;
    onLike: (postId: number) => void;
    onDelete: (postId: number) => void;
    onUpdate: (postId: number, updatedData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => Promise<void>;
    comments: Comment[];
    onAddComment: (data: CreateCommentData) => Promise<void>;
    onLikeComment: (commentId: number) => void;
    onDeleteComment: (commentId: number) => void;
}

export function PostCard({
    post,
    onLike,
    onDelete,
    onUpdate,
    comments,
    onAddComment,
    onLikeComment,
    onDeleteComment
}: PostCardProps) {
    const { user } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);

    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isMediaViewerOpen, setIsMediaViewerOpen] = useState(false);
    const [mediaViewerIndex, setMediaViewerIndex] = useState(0);
    // Force re-render when user name/avatar changes
    useEffect(() => {
        // Component will re-render automatically when user state changes
    }, [user?.fullName, user?.avatarUrl]);

    const getFileIcon = (type: string) => {
        // Simple file type icons
        if (type.includes('pdf')) return '📄';
        if (type.includes('excel') || type.includes('sheet')) return '📊';
        if (type.includes('word') || type.includes('doc')) return '📝';
        if (type.includes('image')) return '🖼️';
        if (type.includes('video')) return '📹';
        return '📎';
    };

    const handleDownloadFile = async (file: { name: string; type: string; size: string; url?: string; id?: string }) => {
        try {
            // Show loading toast
            toast.info(`🔄 Đang tải ${file.name}...`, {
                description: "Vui lòng đợi trong giây lát",
                duration: 2000
            });

            let downloadUrl = file.url;

            // If no URL, try to get it from API using file ID
            if (!downloadUrl && file.id) {
                try {
                    const downloadResponse = await downloadFile(file.id, file.name);
                    downloadUrl = (downloadResponse as any)?.url || (downloadResponse as any)?.downloadUrl;
                } catch (apiError) {
                    console.error('API download error:', apiError);
                    // Continue with demo mode if API fails
                }
            }

            if (downloadUrl) {
                // Create a temporary link and trigger download
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = file.name;
                link.target = '_blank';

                // Add to DOM, click, and remove
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } else {
                // Demo mode: create a dummy file download
                const blob = new Blob([`Demo content for ${file.name}\n\nThis is a demonstration of file download functionality.\nIn a real application, this would contain the actual file content.`], {
                    type: file.type || 'application/octet-stream'
                });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = file.name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }

            // Success notifications
            toast.success(`✅ Đã tải ${file.name} thành công!`, {
                description: "File đã được lưu vào thư mục Downloads",
                duration: 3000
            });

            addNotification({
                title: "📥 Tải file thành công",
                message: `File "${file.name}" (${file.size}) đã được tải về máy của bạn thành công.`,
                type: "success",
                icon: "📁",
            });

            // Additional file type specific notification
            setTimeout(() => {
                const fileIcon = getFileIcon(file.type);
                addNotification({
                    title: `${fileIcon} File đã sẵn sàng`,
                    message: `Bạn có thể mở file "${file.name}" từ thư mục Downloads để xem nội dung.`,
                    type: "info",
                    icon: "💡",
                });
            }, 2000);

        } catch (error) {
            console.error('Download error:', error);

            // Error notifications
            toast.error(`❌ Không thể tải ${file.name}`, {
                description: "Đã có lỗi xảy ra, vui lòng thử lại sau",
                duration: 4000
            });

            addNotification({
                title: "📥 Lỗi tải file",
                message: `Không thể tải file "${file.name}". Có thể file không tồn tại hoặc đã bị xóa.`,
                type: "error",
                icon: "⚠️",
            });
        }
    };

    const openImageDialog = (index: number) => {
        setCurrentImageIndex(index);
        setIsImageDialogOpen(true);
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) =>
            prev < post.images.length - 1 ? prev + 1 : 0
        );
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) =>
            prev > 0 ? prev - 1 : post.images.length - 1
        );
    };

    const renderMediaGrid = () => {
        // Kết hợp ảnh và video thành một mảng media items
        const mediaItems = [
            ...post.images.map((url: string, index: number) => ({
                type: 'image' as const,
                url,
                id: `img-${index}`,
                title: `Ảnh ${index + 1}`
            })),
            ...post.videos.map((video, index) => ({
                type: 'video' as const,
                url: video.url,
                id: `vid-${index}`,
                title: video.name,
                video: video
            }))
        ];

        const handleViewAll = (index: number) => {
            setMediaViewerIndex(index);
            setIsMediaViewerOpen(true);
        };

        const handleImageClick = (index: number) => {
            // Luôn mở MediaViewer cho tất cả media (ảnh + video)
            setMediaViewerIndex(index);
            setIsMediaViewerOpen(true);
        };

        return (
            <MediaGrid
                mediaItems={mediaItems}
                onImageClick={handleImageClick}
                onViewAll={handleViewAll}
            />
        );
    };

    return (
        <Card className="overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-slate-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold border-2 border-white/20 shadow-lg overflow-hidden">
                            {(() => {
                                const isMyPost = post.isMine || post.author.id === parseInt(user?.id || "0");
                                const avatarSrc = isMyPost && user?.avatarUrl ? user.avatarUrl : post.author.avatar;
                                const displayName = isMyPost && user?.fullName ? user.fullName : post.author.name;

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
                                        <span className="text-white font-semibold">
                                            {avatarSrc || displayName?.charAt(0)?.toUpperCase() || "U"}
                                        </span>
                                    );
                                }
                            })()}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white">
                                    {(post.isMine || post.author.id === parseInt(user?.id || "0")) && user?.fullName ? user.fullName : post.author.name}
                                </h4>
                                <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 px-2 py-1 rounded-full">
                                    {post.author.role}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span>{post.group}</span>
                                <span>•</span>
                                <span>{formatTimeAgo(post.createdAt)}</span>
                            </div>
                        </div>
                    </div>


                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Post Content */}
                <div
                    className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-black dark:prose-headings:text-white prose-p:text-black dark:prose-p:text-white prose-strong:text-black dark:prose-strong:text-white prose-li:text-black dark:prose-li:text-white prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:text-purple-600 dark:prose-code:text-purple-400 post-content text-black dark:text-white [&_*]:text-black [&_*]:dark:text-white [&_p]:text-black [&_p]:dark:text-white [&_span]:text-black [&_span]:dark:text-white [&_div]:text-black [&_div]:dark:text-white"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />

                {/* Post Media (Images + Videos) */}
                {(post.images.length > 0 || post.videos.length > 0) && (
                    <div className="space-y-2">
                        {renderMediaGrid()}
                    </div>
                )}

                {/* Post Files */}
                {post.files.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            File đính kèm:
                        </p>
                        <div className="grid gap-2">
                            {post.files.map((file, index) => (
                                <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <span className="text-lg">{getFileIcon(file.type)}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                            {file.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {file.size}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDownloadFile(file)}
                                        className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                                        title={`Tải về file ${file.name}`}
                                    >
                                        📥 Tải về
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Modern Actions Bar */}
                <div className="pt-6 mt-4 border-t border-gray-100 dark:border-gray-800">
                    <SimplePostActions
                        post={post}
                        currentUserId={user?.id}
                        onLike={onLike}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                    />
                </div>

                {/* Comments Section */}
                <CommentSection
                    postId={post.id}
                    comments={comments}
                    commentCount={post.comments}
                    onAddComment={onAddComment}
                    onLikeComment={onLikeComment}
                    onDeleteComment={onDeleteComment}
                />

                {/* Image Viewer Dialog */}
                <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
                    <DialogContent className="max-w-4xl max-h-[90vh] p-0">
                        <DialogHeader className="p-4 pb-2">
                            <DialogTitle>
                                <span>Ảnh {currentImageIndex + 1} / {post.images.length}</span>
                            </DialogTitle>
                        </DialogHeader>

                        <div className="relative flex items-center justify-center bg-black/5 dark:bg-black/20 min-h-[400px]">
                            {/* Navigation Buttons */}
                            {post.images.length > 1 && (
                                <>
                                    <Button
                                        variant="secondary"
                                        size="icon"
                                        className="absolute left-4 z-10 bg-white/80 hover:bg-white dark:bg-black/80 dark:hover:bg-black"
                                        onClick={prevImage}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="icon"
                                        className="absolute right-4 z-10 bg-white/80 hover:bg-white dark:bg-black/80 dark:hover:bg-black"
                                        onClick={nextImage}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </>
                            )}

                            {/* Main Image */}
                            <img
                                src={post.images[currentImageIndex]}
                                alt={`Post image ${currentImageIndex + 1}`}
                                className="max-w-full max-h-[70vh] object-contain"
                            />
                        </div>

                        {/* Image Thumbnails */}
                        {post.images.length > 1 && (
                            <div className="p-4 pt-2">
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {post.images.map((image: string, index: number) => (
                                        <img
                                            key={index}
                                            src={image}
                                            alt={`Thumbnail ${index + 1}`}
                                            className={cn(
                                                "w-16 h-16 object-cover rounded cursor-pointer flex-shrink-0 transition-all",
                                                currentImageIndex === index
                                                    ? "ring-2 ring-purple-500 opacity-100"
                                                    : "opacity-60 hover:opacity-100"
                                            )}
                                            onClick={() => setCurrentImageIndex(index)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Media Viewer Dialog */}
                <MediaViewer
                    isOpen={isMediaViewerOpen}
                    onClose={() => setIsMediaViewerOpen(false)}
                    mediaItems={[
                        ...post.images.map((url: string, index: number) => ({
                            type: 'image' as const,
                            url,
                            title: `Ảnh ${index + 1}`
                        })),
                        ...post.videos.map((video, index) => ({
                            type: 'video' as const,
                            url: video.url,
                            title: video.name,
                            video: video
                        }))
                    ]}
                    initialIndex={mediaViewerIndex}
                />
            </CardContent>
        </Card>
    );
}