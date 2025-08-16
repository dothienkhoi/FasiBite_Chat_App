"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Image, Video, Upload, X } from "lucide-react";

interface MediaUploadProps {
    uploadedFiles: Array<{ name: string; type: string; size: string; url: string; thumbnail?: string }>;
    onFileUpload: (event: React.ChangeEvent<HTMLInputElement>, fileType: 'image' | 'video' | 'file') => void;
    onRemoveFile: (index: number) => void;
    onClearAll: () => void;
}

export function MediaUpload({
    uploadedFiles,
    onFileUpload,
    onRemoveFile,
    onClearAll
}: MediaUploadProps) {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            // MediaUpload chỉ xử lý ảnh
            onFileUpload(event, 'image');
        }
        // Reset input value to allow selecting the same file again
        event.target.value = '';
    };

    const mediaFiles = uploadedFiles.filter(file =>
        file.type.startsWith('image/')
    );

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    📸 Ảnh
                </Label>
                {mediaFiles.length > 0 && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClearAll}
                        className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                    >
                        Xóa tất cả ảnh
                    </Button>
                )}
            </div>

            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 hover:border-purple-400 dark:hover:border-purple-500 transition-colors">
                <div className="text-center">
                    <div className="flex justify-center mb-2">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                            <Upload className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Kéo thả hoặc click để tải lên ảnh
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                        🖼️ JPG, PNG, GIF, WebP • Tối đa 10MB mỗi file • Tối đa 10 ảnh
                    </p>
                    <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                        id="media-upload"
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => document.getElementById('media-upload')?.click()}
                    >
                        <Image className="h-4 w-4 mr-2" />
                        Chọn ảnh
                    </Button>
                </div>
            </div>

            {mediaFiles.length > 0 && (
                <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Ảnh đã chọn ({mediaFiles.length}/10):
                    </Label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                        {mediaFiles.map((file, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg"
                            >
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <Image className="h-4 w-4 text-blue-500 flex-shrink-0" />
                                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                        {file.name}
                                    </span>
                                    <span className="text-xs text-gray-500 dark:text-gray-500 flex-shrink-0">
                                        ({file.size})
                                    </span>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onRemoveFile(index)}
                                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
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
