"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Plus, Users, Edit } from "lucide-react";
import { TipTapEditor } from "@/components/ui/tiptap-editor";
import { MediaUpload } from "./MediaUpload";
import { VideoUpload } from "./VideoUpload";
import { FileOnlyUpload } from "./FileOnlyUpload";

import { useFileUpload } from "../hooks/useFileUpload";
import { toast } from "sonner";
import { availableGroups } from "../hooks/usePostData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CreatePostDialogProps {
    onCreatePost: (postData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string, thumbnail?: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => Promise<void>;
}

export function CreatePostDialog({ onCreatePost }: CreatePostDialogProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedGroupId, setSelectedGroupId] = useState<number>(1);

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

    const handleSubmit = async () => {
        // Validation
        const textContent = content.replace(/<[^>]*>/g, '').trim();
        if (!textContent && uploadedFiles.length === 0) {
            toast.error("Vui lòng nhập nội dung hoặc đính kèm file!");
            return;
        }

        setIsSubmitting(true);
        try {
            await onCreatePost({
                content,
                groupId: selectedGroupId,
                images: getImages(),
                videos: getVideos(),
                files: getFiles()
            });

            // Reset form on success
            handleReset();
        } catch (error) {
            // Error already handled in onCreatePost
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReset = () => {
        setContent("");
        setSelectedGroupId(1);
        resetFiles();
        setIsOpen(false);
    };

    const handleCancel = () => {
        handleReset();
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                    <Plus className="h-4 w-4 mr-2" />
                    Tạo bài viết
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-2xl">
                <DialogHeader className="space-y-3 pb-4 border-b border-slate-200/50 dark:border-slate-700/50">
                    <DialogTitle className="flex items-center gap-3 text-xl font-bold">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-sm opacity-30" />
                            <div className="relative p-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg">
                                <Plus className="h-5 w-5" />
                            </div>
                        </div>
                        <span className="bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
                            Tạo bài viết mới
                        </span>
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 p-1">
                    {/* Compact Group Selection */}
                    <div className="relative">
                        <Card className="relative transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-lg rounded-lg overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-blue-50/40 dark:from-slate-800/40 dark:to-blue-950/40" />
                            <div className="relative p-4 space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-sm">
                                        <Users className="h-4 w-4" />
                                    </div>
                                    <Label htmlFor="group-select" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                        Chọn nhóm *
                                    </Label>
                                </div>
                                <Select
                                    value={selectedGroupId.toString()}
                                    onValueChange={(value) => setSelectedGroupId(parseInt(value))}
                                >
                                    <SelectTrigger className="h-10 bg-white/70 dark:bg-slate-800/70 border-slate-300/50 dark:border-slate-600/50 rounded-lg shadow-sm">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                                            <SelectValue placeholder="Chọn nhóm để đăng bài" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-slate-200/50 dark:border-slate-700/50 shadow-xl">
                                        {availableGroups.map((group) => (
                                            <SelectItem
                                                key={group.id}
                                                value={group.id.toString()}
                                                className="hover:bg-slate-100/70 dark:hover:bg-slate-700/70"
                                            >
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-slate-900 dark:text-slate-100">{group.name}</span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {group.memberCount} thành viên
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </Card>
                    </div>

                    {/* Enhanced Content Editor */}
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-2xl blur-lg opacity-50" />
                        <Card className="relative transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl rounded-xl overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-green-50/40 dark:from-slate-800/40 dark:to-green-950/40" />
                            <div className="relative p-6 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-md">
                                        <Edit className="h-5 w-5" />
                                    </div>
                                    <Label htmlFor="content" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                                        Nội dung *
                                    </Label>
                                </div>
                                <div className="bg-white/70 dark:bg-slate-800/70 rounded-xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden">
                                    <TipTapEditor
                                        content={content}
                                        onChange={setContent}
                                        placeholder="Bạn đang nghĩ gì? Chia sẻ câu chuyện của bạn..."
                                        className="min-h-[250px]"
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Enhanced Media Upload */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-2xl blur-lg opacity-50" />
                            <Card className="relative h-full transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl rounded-xl overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-pink-50/40 dark:from-slate-800/40 dark:to-pink-950/40" />
                                <div className="relative p-6">
                                    <MediaUpload
                                        uploadedFiles={uploadedFiles}
                                        onFileUpload={handleFileUpload}
                                        onRemoveFile={removeUploadedFile}
                                        onClearAll={clearAllFiles}
                                    />
                                </div>
                            </Card>
                        </div>

                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-2xl blur-lg opacity-50" />
                            <Card className="relative h-full transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl rounded-xl overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-purple-50/40 dark:from-slate-800/40 dark:to-purple-950/40" />
                                <div className="relative p-6">
                                    <VideoUpload
                                        uploadedFiles={uploadedFiles}
                                        onFileUpload={handleFileUpload}
                                        onRemoveFile={removeUploadedFile}
                                        onClearAll={clearAllFiles}
                                    />
                                </div>
                            </Card>
                        </div>
                    </div>

                    {/* Enhanced File Upload */}
                    <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-2xl blur-lg opacity-50" />
                        <Card className="relative transform-gpu border-slate-200/50 dark:border-slate-700/50 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl shadow-xl rounded-xl overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-amber-50/40 dark:from-slate-800/40 dark:to-amber-950/40" />
                            <div className="relative p-6">
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Đính kèm file
                                    </Label>
                                    <FileOnlyUpload
                                        uploadedFiles={uploadedFiles}
                                        onFileUpload={handleFileUpload}
                                        onRemoveFile={removeUploadedFile}
                                        onClearAll={clearAllFiles}
                                    />
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
                        <Button
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                            className="flex-1 h-12 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-semibold"
                        >
                            Hủy
                        </Button>
                        <div className="relative flex-1">
                            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-2xl blur-lg opacity-0 hover:opacity-100 transition-opacity duration-300" />
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="relative w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-xl hover:shadow-2xl transition-all duration-300 rounded-xl font-semibold text-white transform hover:scale-[1.02]"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>Đang đăng...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Plus className="h-4 w-4" />
                                        <span>Đăng bài</span>
                                    </div>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}