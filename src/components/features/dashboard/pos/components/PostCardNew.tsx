"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/authStore";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
    ChevronLeft,
    ChevronRight,
    Download,
    Clock,
    MapPin,
    Award
} from "lucide-react";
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

interface PostCardNewProps {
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

export function PostCardNew({
    post,
    onLike,
    onDelete,
    onUpdate,
    comments,
    onAddComment,
    onLikeComment,
    onDeleteComment
}: PostCardNewProps) {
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
        // Modern file type icons
        if (type.includes('pdf')) return '📄';
        if (type.includes('excel') || type.includes('sheet')) return '📊';
        if (type.includes('word') || type.includes('doc')) return '📝';
        if (type.includes('image')) return '🖼️';
        if (type.includes('video')) return '📹';
        if (type.includes('zip') || type.includes('rar')) return '📦';
        if (type.includes('audio')) return '🎵';
        return '📎';
    };

    const handleDownloadFile = async (file: { name: string; type: string; size: string; url?: string; id?: string }) => {
        try {
            let downloadUrl = '';
            let fileName = file.name;

            if (file.url) {
                downloadUrl = file.url;
            } else if (file.id) {
                const response = await downloadFile(file.id, file.name);
                // downloadFile already returns a blob, so we don't need to create one
                downloadUrl = URL.createObjectURL(response as Blob);
            } else {
                // Demo mode
                const demoContent = new Blob([`Demo file content for ${file.name}`], { type: 'text/plain' });
                downloadUrl = URL.createObjectURL(demoContent);
                fileName = `demo_${file.name}`;
            }

            if (downloadUrl) {
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(downloadUrl);
            }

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

        } catch (error) {
            console.error('Download error:', error);
            toast.error(`❌ Không thể tải ${file.name}`, {
                description: "Đã có lỗi xảy ra, vui lòng thử lại sau",
                duration: 4000
            });
        }
    };



    const renderMediaGrid = () => {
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

    // Get author info (prioritize current user if it's their post)
    const isMyPost = post.isMine || post.author.id === parseInt(user?.id || "0");
    const avatarSrc = isMyPost && user?.avatarUrl ? user.avatarUrl : post.author.avatar;
    const displayName = isMyPost && user?.fullName ? user.fullName : post.author.name;

    return (
        <Card className="group overflow-hidden bg-gradient-to-br from-white via-gray-50/50 to-white dark:from-gray-900 dark:via-gray-800/50 dark:to-gray-900 shadow-md hover:shadow-xl hover:shadow-blue-500/10 dark:hover:shadow-blue-500/20 transition-all duration-300 border-0 ring-1 ring-gray-200/70 dark:ring-gray-700/70 hover:ring-blue-300/50 dark:hover:ring-blue-500/50 transform-gpu min-h-[140px] backdrop-blur-sm">
            {/* Compact Header */}
            <div className="relative min-h-[70px] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/8 via-purple-500/6 to-pink-500/8 dark:from-blue-500/15 dark:via-purple-500/12 dark:to-pink-500/15 opacity-80"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-white/40 dark:from-transparent dark:via-gray-900/20 dark:to-gray-900/40"></div>
                <CardHeader className="relative pb-4 min-h-[70px] backdrop-blur-sm">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            {/* Compact Avatar */}
                            <div className="relative group/avatar">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full p-0.5 shadow-lg group-hover/avatar:shadow-xl transition-all duration-300">
                                    <div className="w-full h-full bg-white dark:bg-gray-900 rounded-full flex items-center justify-center overflow-hidden relative">
                                        {avatarSrc?.startsWith('data:') || avatarSrc?.startsWith('http') ? (
                                            <img
                                                src={avatarSrc}
                                                alt={`${displayName} avatar`}
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        ) : (
                                            <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                                {avatarSrc || displayName?.charAt(0)?.toUpperCase() || "U"}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {/* Status indicator */}
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gradient-to-br from-green-400 to-green-600 border-2 border-white dark:border-gray-900 rounded-full shadow-sm"></div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 min-h-[24px]">
                                    <h4 className="font-bold text-gray-900 dark:text-white text-base bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent">
                                        {displayName}
                                    </h4>
                                    <Badge
                                        variant="secondary"
                                        className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 text-white text-xs px-2 py-1 rounded-full shadow-sm"
                                    >
                                        {post.author.role}
                                    </Badge>
                                    {isMyPost && (
                                        <Badge variant="outline" className="text-xs border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
                                            <Award className="w-3 h-3 mr-1" />
                                            Của tôi
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center gap-1 bg-gray-100/50 dark:bg-gray-800/50 px-2 py-1 rounded-full">
                                        <MapPin className="w-3 h-3 text-blue-500" />
                                        <span className="font-medium">{post.group}</span>
                                    </div>
                                    <div className="flex items-center gap-1 bg-gray-100/50 dark:bg-gray-800/50 px-2 py-1 rounded-full">
                                        <Clock className="w-3 h-3 text-green-500" />
                                        <span>{formatTimeAgo(post.createdAt)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardHeader>
            </div>

            <CardContent className="space-y-6 pt-3 px-4 transform-gpu">
                {/* Compact Post Content */}
                <div className="relative">
                    <div className="prose prose-base max-w-none dark:prose-invert prose-headings:text-black dark:prose-headings:text-white prose-p:text-black dark:prose-p:text-white prose-strong:text-black dark:prose-strong:text-white prose-li:text-black dark:prose-li:text-white prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:text-purple-600 dark:prose-code:text-purple-400 post-content min-h-[40px] leading-normal text-black dark:text-white [&_*]:text-black [&_*]:dark:text-white [&_p]:text-black [&_p]:dark:text-white [&_span]:text-black [&_span]:dark:text-white [&_div]:text-black [&_div]:dark:text-white">
                        <div dangerouslySetInnerHTML={{ __html: post.content }} />
                    </div>
                </div>

                {/* Stunning Media Grid */}
                {(post.images.length > 0 || post.videos.length > 0) && (
                    <div className="space-y-4 transform-gpu">
                        <div className="relative rounded-2xl overflow-hidden border border-gray-200/50 dark:border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-500 min-h-[200px] group/media bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover/media:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative z-10">
                                {renderMediaGrid()}
                            </div>
                        </div>
                    </div>
                )}

                {/* Enhanced Files Section */}
                {post.files.length > 0 && (
                    <div className="space-y-3 transform-gpu">
                        <div className="flex items-center gap-3 px-1">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                                <Download className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">
                                File đính kèm
                                <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                                    ({post.files.length})
                                </span>
                            </h3>
                        </div>
                        <div className="grid gap-3">
                            {post.files.map((file, index) => (
                                <div key={index} className="group flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white text-xl shadow-md">
                                        {getFileIcon(file.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-900 dark:text-white truncate text-base">
                                            {file.name}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                {file.size}
                                            </span>
                                            <span className="text-gray-300 dark:text-gray-600">•</span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                                                {file.type.split('/')[1] || 'File'}
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        variant="default"
                                        size="sm"
                                        onClick={() => handleDownloadFile(file)}
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg group-hover:scale-105 transition-all duration-200 rounded-lg px-4"
                                        title={`Tải về ${file.name}`}
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        Tải về
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Compact Actions Bar */}
                <div className="pt-4 mt-3 border-t border-gray-100 dark:border-gray-800">
                    <SimplePostActions
                        post={post}
                        currentUserId={user?.id}
                        onLike={onLike}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                    />
                </div>

                {/* Compact Comments Section */}
                <div className="mt-4 bg-gradient-to-br from-gray-50/80 to-gray-100/80 dark:from-gray-800/30 dark:to-gray-900/30 rounded-xl p-4 border border-gray-100/50 dark:border-gray-700/50 backdrop-blur-sm">
                    <CommentSection
                        postId={post.id}
                        comments={comments}
                        commentCount={post.comments}
                        onAddComment={onAddComment}
                        onLikeComment={onLikeComment}
                        onDeleteComment={onDeleteComment}
                    />
                </div>

                {/* Media Viewer Dialog */}
                {isMediaViewerOpen && (
                    <MediaViewer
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
                        isOpen={isMediaViewerOpen}
                        onClose={() => setIsMediaViewerOpen(false)}
                    />
                )}
            </CardContent>
        </Card>
    );
}
