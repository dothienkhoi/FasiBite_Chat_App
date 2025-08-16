"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Video, Upload, X, Play } from "lucide-react";

interface VideoUploadProps {
    uploadedFiles: Array<{ name: string; type: string; size: string; url: string; thumbnail?: string }>;
    onFileUpload: (event: React.ChangeEvent<HTMLInputElement>, fileType: 'image' | 'video' | 'file') => void;
    onRemoveFile: (index: number) => void;
    onClearAll: () => void;
}

export function VideoUpload({
    uploadedFiles,
    onFileUpload,
    onRemoveFile,
    onClearAll
}: VideoUploadProps) {
    const handleVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onFileUpload(event, 'video');
        // Reset input value to allow selecting the same file again
        event.target.value = '';
    };

    const videoFiles = uploadedFiles.filter(file =>
        file.type.startsWith('video/')
    );

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    🎥 Video
                </Label>
                {videoFiles.length > 0 && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClearAll}
                        className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                        Xóa tất cả video
                    </Button>
                )}
            </div>

            <div className="border-2 border-dashed border-purple-300 dark:border-purple-600 rounded-lg p-4 hover:border-purple-400 dark:hover:border-purple-500 transition-colors bg-purple-50/30 dark:bg-purple-900/10">
                <div className="text-center">
                    <div className="flex justify-center mb-2">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <Video className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <p className="text-sm text-purple-700 dark:text-purple-300 mb-2 font-medium">
                        Tải lên video của bạn
                    </p>
                    <p className="text-xs text-purple-600 dark:text-purple-400">
                        🎬 MP4, MOV, WebM, AVI • Tối đa 10MB mỗi file • Tối đa 3 video
                    </p>
                    <input
                        type="file"
                        multiple
                        accept="video/mp4,video/webm,video/ogg,video/avi,video/mov,video/wmv,video/flv"
                        onChange={handleVideoChange}
                        className="hidden"
                        id="video-upload"
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3 border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-900/20"
                        onClick={() => document.getElementById('video-upload')?.click()}
                    >
                        <Upload className="h-4 w-4 mr-2" />
                        Chọn video
                    </Button>
                </div>
            </div>

            {videoFiles.length > 0 && (
                <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Video đã chọn ({videoFiles.length}/3):
                    </Label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {videoFiles.map((file, index) => (
                            <div
                                key={index}
                                className="flex items-start justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-700"
                            >
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="flex-shrink-0">
                                        {file.thumbnail ? (
                                            <div className="relative w-12 h-8 rounded overflow-hidden bg-gray-200">
                                                <img
                                                    src={file.thumbnail}
                                                    alt={file.name}
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                                    <Play className="h-3 w-3 text-white fill-white" />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-12 h-8 bg-purple-100 dark:bg-purple-800 rounded flex items-center justify-center">
                                                <Video className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0 pr-2">
                                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 break-words">
                                            {file.name}
                                        </p>
                                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                                            {file.size} • Video
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onRemoveFile(index)}
                                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 flex-shrink-0"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
