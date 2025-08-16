"use client";

import { useState, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
    Paperclip,
    X,
    Upload,
    File,
    Image,
    Video,
    Music,
    FileText,
    Download,
    Eye,
    Trash2,
    AlertCircle,
} from "lucide-react";
import { uploadFile, uploadConversationFiles, downloadFile, deleteFile } from "@/lib/api-client";
import { toast } from "sonner";
import { FileUpload as FileUploadType, FilePreview } from "@/types/group.types";
import { cn } from "@/lib/utils";

interface FileUploadProps {
    conversationId?: string;
    multiple?: boolean;
    maxFiles?: number;
    maxFileSize?: number; // in MB
    acceptedTypes?: string[];
    onFilesUploaded?: (files: FileUploadType[]) => void;
    onFileDeleted?: (fileId: string) => void;
    className?: string;
    disabled?: boolean;
}

const ACCEPTED_FILE_TYPES = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    video: ['video/mp4', 'video/webm', 'video/ogg'],
    audio: ['audio/mp3', 'audio/wav', 'audio/ogg'],
    document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
};

export function FileUpload({
    conversationId,
    multiple = false,
    maxFiles = 10,
    maxFileSize = 10, // 10MB default
    acceptedTypes,
    onFilesUploaded,
    onFileDeleted,
    className,
    disabled = false,
}: FileUploadProps) {
    const [previews, setPreviews] = useState<FilePreview[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Upload mutations
    const uploadSingleMutation = useMutation({
        mutationFn: ({ file, conversationId }: { file: File; conversationId?: string }) =>
            uploadFile(file, conversationId),
        onSuccess: (response, { file }) => {
            if (response.success && response.data) {
                // Update preview to show uploaded
                setPreviews(prev => prev.map(p =>
                    p.file === file ? { ...p, uploading: false, uploaded: true } : p
                ));
                onFilesUploaded?.([response.data]);
                toast.success(`Tải lên "${file.name}" thành công!`);
            }
        },
        onError: (error: any, { file }) => {
            setPreviews(prev => prev.map(p =>
                p.file === file ? {
                    ...p,
                    uploading: false,
                    error: error?.response?.data?.message || "Lỗi tải lên"
                } : p
            ));
            toast.error(`Lỗi tải lên "${file.name}"`, {
                description: error?.response?.data?.message || "Vui lòng thử lại",
            });
        },
    });

    const uploadMultipleMutation = useMutation({
        mutationFn: ({ files, conversationId }: { files: File[]; conversationId: string }) =>
            uploadConversationFiles(files, conversationId),
        onSuccess: (response, { files }) => {
            if (response.success && response.data) {
                // Update all previews to show uploaded
                setPreviews(prev => prev.map(p =>
                    files.includes(p.file) ? { ...p, uploading: false, uploaded: true } : p
                ));
                onFilesUploaded?.(response.data);
                toast.success(`Tải lên ${files.length} file thành công!`);
            }
        },
        onError: (error: any, { files }) => {
            setPreviews(prev => prev.map(p =>
                files.includes(p.file) ? {
                    ...p,
                    uploading: false,
                    error: error?.response?.data?.message || "Lỗi tải lên"
                } : p
            ));
            toast.error("Lỗi tải lên files", {
                description: error?.response?.data?.message || "Vui lòng thử lại",
            });
        },
    });

    const getFileType = (file: File): 'image' | 'video' | 'audio' | 'document' => {
        if (ACCEPTED_FILE_TYPES.image.includes(file.type)) return 'image';
        if (ACCEPTED_FILE_TYPES.video.includes(file.type)) return 'video';
        if (ACCEPTED_FILE_TYPES.audio.includes(file.type)) return 'audio';
        return 'document';
    };

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'image': return Image;
            case 'video': return Video;
            case 'audio': return Music;
            default: return FileText;
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const validateFile = (file: File) => {
        // Check file size
        if (file.size > maxFileSize * 1024 * 1024) {
            toast.error(`File "${file.name}" quá lớn`, {
                description: `Kích thước tối đa: ${maxFileSize}MB`,
            });
            return false;
        }

        // Check file type
        if (acceptedTypes && !acceptedTypes.includes(file.type)) {
            toast.error(`File "${file.name}" không được hỗ trợ`, {
                description: "Vui lòng chọn file khác",
            });
            return false;
        }

        return true;
    };

    const createFilePreview = (file: File): FilePreview => {
        const type = getFileType(file);
        let preview = '';

        if (type === 'image') {
            preview = URL.createObjectURL(file);
        }

        return {
            id: Math.random().toString(36).substr(2, 9),
            file,
            preview,
            type,
            uploading: false,
            uploaded: false,
        };
    };

    const handleFiles = useCallback((files: FileList | File[]) => {
        const fileArray = Array.from(files);

        // Validate max files
        if (previews.length + fileArray.length > maxFiles) {
            toast.error(`Chỉ có thể tải lên tối đa ${maxFiles} files`);
            return;
        }

        // Validate each file
        const validFiles = fileArray.filter(validateFile);
        if (validFiles.length === 0) return;

        // Create previews
        const newPreviews = validFiles.map(createFilePreview);
        setPreviews(prev => [...prev, ...newPreviews]);

        // Upload files
        if (multiple && conversationId) {
            // Upload multiple files at once
            uploadMultipleMutation.mutate({ files: validFiles, conversationId });
        } else {
            // Upload files individually
            validFiles.forEach(file => {
                uploadSingleMutation.mutate({ file, conversationId });
            });
        }

        // Mark as uploading
        setPreviews(prev => prev.map(p =>
            newPreviews.some(np => np.id === p.id) ? { ...p, uploading: true } : p
        ));
    }, [previews.length, maxFiles, multiple, conversationId, uploadMultipleMutation, uploadSingleMutation]);

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            handleFiles(files);
        }
        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const files = e.dataTransfer.files;
        if (files) {
            handleFiles(files);
        }
    };

    const removePreview = (id: string) => {
        setPreviews(prev => {
            const preview = prev.find(p => p.id === id);
            if (preview?.preview) {
                URL.revokeObjectURL(preview.preview);
            }
            return prev.filter(p => p.id !== id);
        });
    };

    const openFileDialog = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className={cn("space-y-4", className)}>
            {/* Upload Area */}
            <div
                className={cn(
                    "border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer",
                    isDragOver
                        ? "border-blue-400 bg-blue-50 dark:bg-blue-950"
                        : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500",
                    disabled && "opacity-50 cursor-not-allowed"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={disabled ? undefined : openFileDialog}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple={multiple}
                    onChange={handleFileInput}
                    className="hidden"
                    accept={acceptedTypes?.join(',')}
                    disabled={disabled}
                />

                <div className="flex flex-col items-center gap-2">
                    <Upload className="h-10 w-10 text-gray-400" />
                    <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {isDragOver ? "Thả files ở đây" : "Chọn files hoặc kéo thả vào đây"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Tối đa {maxFiles} files, {maxFileSize}MB mỗi file
                        </p>
                    </div>
                    <Button variant="outline" size="sm" disabled={disabled}>
                        <Paperclip className="h-4 w-4 mr-2" />
                        Chọn files
                    </Button>
                </div>
            </div>

            {/* File Previews */}
            {previews.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        Files đã chọn ({previews.length})
                    </h4>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {previews.map((preview) => {
                            const FileIcon = getFileIcon(preview.type);

                            return (
                                <Card key={preview.id} className="p-3">
                                    <div className="flex items-center gap-3">
                                        {/* File Icon/Preview */}
                                        <div className="flex-shrink-0">
                                            {preview.type === 'image' && preview.preview ? (
                                                <img
                                                    src={preview.preview}
                                                    alt={preview.file.name}
                                                    className="w-12 h-12 object-cover rounded"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
                                                    <FileIcon className="h-6 w-6 text-gray-500" />
                                                </div>
                                            )}
                                        </div>

                                        {/* File Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                    {preview.file.name}
                                                </p>
                                                <Badge variant={preview.type === 'image' ? 'default' : 'secondary'}>
                                                    {preview.type}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                {formatFileSize(preview.file.size)}
                                            </p>

                                            {/* Upload Status */}
                                            {preview.uploading && (
                                                <div className="mt-2">
                                                    <Progress value={preview.progress || 0} className="h-1" />
                                                    <p className="text-xs text-blue-600 mt-1">Đang tải lên...</p>
                                                </div>
                                            )}

                                            {preview.uploaded && (
                                                <p className="text-xs text-green-600 mt-1">✅ Đã tải lên</p>
                                            )}

                                            {preview.error && (
                                                <div className="flex items-center gap-1 mt-1">
                                                    <AlertCircle className="h-3 w-3 text-red-500" />
                                                    <p className="text-xs text-red-600">{preview.error}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-1">
                                            {preview.type === 'image' && preview.preview && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        window.open(preview.preview, '_blank');
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            )}

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removePreview(preview.id);
                                                }}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}




