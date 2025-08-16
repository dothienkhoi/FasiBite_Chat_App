"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Edit, X, Users } from "lucide-react";
import { TipTapEditor } from "@/components/ui/tiptap-editor";
import { MediaUpload } from "./MediaUpload";
import { VideoUpload } from "./VideoUpload";
import { FileOnlyUpload } from "./FileOnlyUpload";
import { useFileUpload } from "../hooks/useFileUpload";
import { toast } from "sonner";

import type { Post } from "../hooks/usePostData";
import { availableGroups } from "../hooks/usePostData";

interface EditPostDialogProps {
    post: Post;
    isOpen: boolean;
    onClose: () => void;
    onUpdatePost: (postId: number, updatedData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => Promise<void>;
}

export function EditPostDialog({
    post,
    isOpen,
    onClose,
    onUpdatePost
}: EditPostDialogProps) {
    const [content, setContent] = useState(post.content);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedGroupId, setSelectedGroupId] = useState<number>(() => {
        // Find group ID based on current group name
        const currentGroup = availableGroups.find(g => g.name === post.group);
        return currentGroup ? currentGroup.id : 1;
    });
    const [existingImages, setExistingImages] = useState<string[]>(post.images);
    const [existingVideos, setExistingVideos] = useState<Array<{ name: string, type: string, size: string, url: string }>>(post.videos);
    const [existingFiles, setExistingFiles] = useState<Array<{ name: string, type: string, size: string }>>(post.files);


    const {
        uploadedFiles,
        handleFileUpload,
        removeUploadedFile,
        clearAllFiles,
        resetFiles,
        getImages,
        getVideos,
        getFiles
    } = useFileUpload();

    // Initialize form data when dialog opens
    useEffect(() => {
        if (isOpen) {
            setContent(post.content);
            setExistingImages(post.images);
            setExistingVideos(post.videos);
            setExistingFiles(post.files);
            // Reset files first
            resetFiles();
        }
    }, [isOpen, post.id, post.content, post.images, post.videos, post.files, resetFiles]);

    const removeExistingImage = (index: number) => {
        setExistingImages(prev => prev.filter((_, i) => i !== index));
        toast.success("Đã xóa ảnh!");
    };

    const removeExistingVideo = (index: number) => {
        setExistingVideos(prev => prev.filter((_, i) => i !== index));
        toast.success("Đã xóa video!");
    };

    const removeExistingFile = (index: number) => {
        setExistingFiles(prev => prev.filter((_, i) => i !== index));
        toast.success("Đã xóa file!");
    };

    const handleSubmit = async () => {
        // Validation
        const textContent = content.replace(/<[^>]*>/g, '').trim();
        const totalImages = existingImages.length + getImages().length;
        const totalVideos = existingVideos.length + getVideos().length;
        const totalFiles = existingFiles.length + getFiles().length;

        if (!textContent && totalImages === 0 && totalVideos === 0 && totalFiles === 0) {
            toast.error("Vui lòng nhập nội dung hoặc đính kèm file!");
            return;
        }



        setIsSubmitting(true);
        try {
            // Combine existing and new media/files
            const newImages = getImages(); // getImages() already returns string URLs
            const newVideos = getVideos().map(f => ({
                name: f.name,
                type: f.type,
                size: f.size,
                url: f.url
            }));
            const newFiles = getFiles();

            await onUpdatePost(post.id, {
                content,
                groupId: selectedGroupId,
                images: [...existingImages, ...newImages],
                videos: [...existingVideos, ...newVideos],
                files: [...existingFiles, ...newFiles]
            });

            onClose();
        } catch (error) {
            // Error handling is already done in updatePost function
            console.error('Edit post error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        // Directly close without confirmation
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!open) {
                handleCancel();
            }
        }}>
            <DialogContent className="max-w-4xl h-[95vh] max-h-[95vh] overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl flex flex-col">
                <DialogHeader className="space-y-4 pb-6 border-b border-slate-200/50 dark:border-slate-700/50 flex-shrink-0">
                    <DialogTitle className="flex items-center gap-4 text-2xl font-bold">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur-md opacity-30" />
                            <div className="relative p-3 rounded-2xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white shadow-lg">
                                <Edit className="h-6 w-6" />
                            </div>
                        </div>
                        <span className="bg-gradient-to-r from-purple-600 to-cyan-600 dark:from-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
                            Chỉnh sửa bài viết
                        </span>
                    </DialogTitle>
                    <DialogDescription className="text-lg text-muted-foreground ml-16">
                        Cập nhật nội dung, nhóm hoặc file đính kèm của bài viết để chia sẻ thông tin mới nhất
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-1 custom-scrollbar">
                    <div className="space-y-5">
                        {/* Group Selection Card */}
                        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                            <Label className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                Thông báo đến nhóm *
                            </Label>
                            <Select
                                value={selectedGroupId.toString()}
                                onValueChange={(value) => setSelectedGroupId(parseInt(value))}
                            >
                                <SelectTrigger className="w-full border-slate-300/50 dark:border-slate-600/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm hover:border-blue-500/50 focus:border-blue-500 focus:ring-blue-500/50 transition-all duration-200 h-12">
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        <SelectValue placeholder="Chọn nhóm để thông báo" className="text-slate-900 dark:text-white" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                                    {availableGroups.map((group) => (
                                        <SelectItem
                                            key={group.id}
                                            value={group.id.toString()}
                                            className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70 p-3"
                                        >
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-900 dark:text-white">{group.name}</span>
                                                <span className="text-xs text-slate-600 dark:text-slate-400">
                                                    {group.memberCount} thành viên • {group.description}
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg mt-3">
                                <span>📢</span>
                                <span>Bài viết sẽ được thông báo đến tất cả thành viên trong nhóm được chọn</span>
                            </div>
                        </div>

                        {/* Content Card */}
                        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                            <Label className="text-sm font-semibold text-slate-900 dark:text-white mb-3 block">
                                📝 Nội dung *
                            </Label>
                            <TipTapEditor
                                content={content}
                                onChange={setContent}
                                placeholder="Cập nhật nội dung bài viết..."
                                className="min-h-[200px]"
                            />
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                                💡 Sử dụng các công cụ định dạng để làm nổi bật nội dung
                            </p>
                        </div>

                        {/* Media & Files Grid - 3 Columns for Images, Videos, Files */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                            {/* Image Upload Card */}
                            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <Label className="text-sm font-semibold text-slate-900 dark:text-white mb-3 block">
                                    🖼️ Cập nhật ảnh
                                </Label>
                                <MediaUpload
                                    uploadedFiles={uploadedFiles}
                                    onFileUpload={handleFileUpload}
                                    onRemoveFile={removeUploadedFile}
                                    onClearAll={clearAllFiles}
                                />
                            </div>

                            {/* Video Upload Card */}
                            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <Label className="text-sm font-semibold text-slate-900 dark:text-white mb-3 block">
                                    🎥 Cập nhật video
                                </Label>
                                <VideoUpload
                                    uploadedFiles={uploadedFiles}
                                    onFileUpload={handleFileUpload}
                                    onRemoveFile={removeUploadedFile}
                                    onClearAll={clearAllFiles}
                                />
                            </div>

                            {/* File Upload Card */}
                            <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                <Label className="text-sm font-semibold text-slate-900 dark:text-white mb-3 block">
                                    📎 Cập nhật file đính kèm
                                </Label>
                                <FileOnlyUpload
                                    uploadedFiles={uploadedFiles}
                                    onFileUpload={handleFileUpload}
                                    onRemoveFile={removeUploadedFile}
                                    onClearAll={clearAllFiles}
                                />
                            </div>
                        </div>

                        {/* Existing Media & Files - Separated by Type */}
                        {(existingImages.length > 0 || existingVideos.length > 0 || existingFiles.length > 0) && (
                            <div className="space-y-5">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                    📁 Nội dung hiện có
                                    <span className="text-sm font-normal text-slate-600 dark:text-slate-400">(có thể xóa hoặc giữ lại)</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                                    {/* Existing Images */}
                                    {existingImages.length > 0 && (
                                        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                            <div className="flex items-center justify-between mb-3">
                                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                                    🖼️ Ảnh hiện tại ({existingImages.length})
                                                </h4>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setExistingImages([])}
                                                    className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                >
                                                    Xóa tất cả
                                                </Button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                {existingImages.map((image, index) => (
                                                    <div key={index} className="relative group aspect-square">
                                                        <img
                                                            src={image}
                                                            alt={`Current image ${index + 1}`}
                                                            className="w-full h-full object-cover rounded-lg border hover:shadow-md transition-shadow"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => removeExistingImage(index)}
                                                            className="absolute -top-1 -right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                                                            title="Xóa ảnh"
                                                        >
                                                            <X className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Existing Videos */}
                                    {existingVideos.length > 0 && (
                                        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                            <div className="flex items-center justify-between mb-3">
                                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                                    🎥 Video hiện tại ({existingVideos.length})
                                                </h4>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setExistingVideos([])}
                                                    className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                >
                                                    Xóa tất cả
                                                </Button>
                                            </div>
                                            <div className="space-y-3">
                                                {existingVideos.map((video, index) => (
                                                    <div key={index} className="relative group bg-slate-50/70 dark:bg-slate-800/70 backdrop-blur-sm p-3 rounded-lg border border-slate-200/50 dark:border-slate-700/50">
                                                        <div className="flex items-start gap-3">
                                                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500/20 to-blue-500/20 dark:from-purple-500/30 dark:to-blue-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                <span className="text-lg">🎥</span>
                                                            </div>
                                                            <div className="flex-1 min-w-0 pr-2">
                                                                <p className="text-sm font-medium text-slate-900 dark:text-white break-words">
                                                                    {video.name}
                                                                </p>
                                                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                                                    {video.size} • {video.type}
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeExistingVideo(index)}
                                                                className="text-red-500 hover:text-red-600 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors flex-shrink-0"
                                                                title="Xóa video"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Existing Files */}
                                    {existingFiles.length > 0 && (
                                        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm rounded-xl p-5 border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
                                            <div className="flex items-center justify-between mb-3">
                                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                                    📎 File hiện tại ({existingFiles.length})
                                                </h4>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setExistingFiles([])}
                                                    className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                >
                                                    Xóa tất cả
                                                </Button>
                                            </div>
                                            <div className="space-y-2">
                                                {existingFiles.map((file, index) => (
                                                    <div key={index} className="bg-slate-50/70 dark:bg-slate-800/70 backdrop-blur-sm p-3 rounded-lg border border-slate-200/50 dark:border-slate-700/50 hover:shadow-sm transition-shadow">
                                                        <div className="flex items-start gap-3">
                                                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 dark:from-blue-500/30 dark:to-cyan-500/30 rounded flex items-center justify-center flex-shrink-0">
                                                                <span className="text-sm">📎</span>
                                                            </div>
                                                            <div className="flex-1 min-w-0 pr-2">
                                                                <p className="text-sm font-medium text-slate-900 dark:text-white break-words">
                                                                    {file.name}
                                                                </p>
                                                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                                                    {file.size}
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeExistingFile(index)}
                                                                className="text-red-500 hover:text-red-600 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors flex-shrink-0"
                                                                title="Xóa file"
                                                            >
                                                                <X className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-blue-50/70 dark:bg-blue-900/20 backdrop-blur-sm border border-blue-200/50 dark:border-blue-800/50 rounded-lg p-3">
                                    <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center gap-2">
                                        <span>💡</span>
                                        <span>Bạn có thể xóa nội dung hiện có và thêm mới, hoặc giữ nguyên và bổ sung thêm.</span>
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="border-t border-slate-200/50 dark:border-slate-700/50 pt-4 mt-4 flex-shrink-0">
                    <div className="flex gap-3 w-full">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                            className="flex-1 h-12 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white"
                        >
                            Hủy
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="flex-1 h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    Đang cập nhật...
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span>✏️</span>
                                    Cập nhật bài viết
                                </div>
                            )}
                        </Button>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 text-center w-full mt-3">
                        💡 Nhấn ESC hoặc click ngoài để đóng
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}