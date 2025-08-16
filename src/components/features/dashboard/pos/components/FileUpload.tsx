"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Image, FileText, Trash2, AlertCircle, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UploadedFile } from "../hooks/useFileUpload";

interface FileUploadProps {
    uploadedFiles: UploadedFile[];
    onFileUpload: (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'file') => void;
    onRemoveFile: (index: number) => void;
    onClearAll: () => void;
}

export function FileUpload({
    uploadedFiles,
    onFileUpload,
    onRemoveFile,
    onClearAll
}: FileUploadProps) {
    // Generate unique IDs to avoid conflicts when multiple FileUpload components exist
    const uniqueId = useMemo(() => Math.random().toString(36).substr(2, 9), []);

    // File limits
    const MAX_IMAGES = 10;
    const MAX_VIDEOS = 3;
    const MAX_FILES = 5;

    // Count current files by type
    const currentImages = uploadedFiles.filter(f => f.type.startsWith('image/')).length;
    const currentVideos = uploadedFiles.filter(f => f.type.startsWith('video/')).length;
    const currentFiles = uploadedFiles.filter(f => !f.type.startsWith('image/') && !f.type.startsWith('video/')).length;

    const getFileIcon = (type: string) => {
        if (type.startsWith('image')) return <Image className="h-4 w-4 text-blue-500" />;
        if (type.startsWith('video')) return <Video className="h-4 w-4 text-green-500" />;
        return <FileText className="h-4 w-4 text-gray-500" />;
    };

    return (
        <div className="space-y-4">
            {/* File Limits Display */}
            <div className="grid grid-cols-3 gap-3">
                <div className={cn(
                    "flex items-center justify-between p-2 rounded-lg border",
                    currentImages >= MAX_IMAGES ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700"
                )}>
                    <div className="flex items-center gap-2">
                        <Image className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-medium">Ảnh</span>
                    </div>
                    <div className={cn(
                        "text-sm font-mono",
                        currentImages >= MAX_IMAGES ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"
                    )}>
                        {currentImages}/{MAX_IMAGES}
                    </div>
                </div>

                <div className={cn(
                    "flex items-center justify-between p-2 rounded-lg border",
                    currentVideos >= MAX_VIDEOS ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700"
                )}>
                    <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-medium">Video</span>
                    </div>
                    <div className={cn(
                        "text-sm font-mono",
                        currentVideos >= MAX_VIDEOS ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"
                    )}>
                        {currentVideos}/{MAX_VIDEOS}
                    </div>
                </div>

                <div className={cn(
                    "flex items-center justify-between p-2 rounded-lg border",
                    currentFiles >= MAX_FILES ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700"
                )}>
                    <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium">File</span>
                    </div>
                    <div className={cn(
                        "text-sm font-mono",
                        currentFiles >= MAX_FILES ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-400"
                    )}>
                        {currentFiles}/{MAX_FILES}
                    </div>
                </div>
            </div>

            {/* Upload Buttons */}
            <div className="flex flex-wrap gap-2">
                <div>
                    <input
                        id={`imageUpload-${uniqueId}`}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => onFileUpload(e, 'image')}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => document.getElementById(`imageUpload-${uniqueId}`)?.click()}
                        disabled={currentImages >= MAX_IMAGES}
                    >
                        <Image className="h-4 w-4" />
                        Thêm ảnh
                    </Button>
                </div>

                <div>
                    <input
                        id={`videoUpload-${uniqueId}`}
                        type="file"
                        accept="video/*"
                        multiple
                        className="hidden"
                        onChange={(e) => onFileUpload(e, 'video')}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => document.getElementById(`videoUpload-${uniqueId}`)?.click()}
                        disabled={currentVideos >= MAX_VIDEOS}
                    >
                        <Video className="h-4 w-4" />
                        Thêm video
                    </Button>
                </div>

                <div>
                    <input
                        id={`fileUpload-${uniqueId}`}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => onFileUpload(e, 'file')}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => document.getElementById(`fileUpload-${uniqueId}`)?.click()}
                        disabled={currentFiles >= MAX_FILES}
                    >
                        <FileText className="h-4 w-4" />
                        Đính kèm file
                    </Button>
                </div>
            </div>

            {/* File Preview */}
            {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            File đã chọn ({uploadedFiles.length}):
                        </p>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onClearAll}
                            className="text-gray-900 dark:text-white hover:text-red-700 text-xs"
                        >
                            Xóa tất cả
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto">
                        {uploadedFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                {file.type.startsWith('image') ? (
                                    <div className="flex-shrink-0">
                                        <img
                                            src={file.url}
                                            alt={file.name}
                                            className="w-8 h-8 object-cover rounded"
                                        />
                                    </div>
                                ) : (
                                    <div className="flex-shrink-0">
                                        {getFileIcon(file.type)}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {file.size}
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onRemoveFile(index)}
                                    className="text-gray-900 dark:text-white hover:text-red-700 p-1 h-auto"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}