"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    File,
    Image,
    Video,
    Music,
    FileText,
    Download,
    Eye,
    Trash2,
    MoreVertical,
    ExternalLink,
    Copy,
    Share2,
    Calendar,
    User,
} from "lucide-react";
import { downloadFile, deleteFile } from "@/lib/api-client";
import { toast } from "sonner";
import { FileUpload } from "@/types/group.types";
import { cn } from "@/lib/utils";

interface FileViewerProps {
    files: FileUpload[];
    onFileDeleted?: (fileId: string) => void;
    showActions?: boolean;
    showDetails?: boolean;
    compact?: boolean;
    className?: string;
}

export function FileViewer({
    files,
    onFileDeleted,
    showActions = true,
    showDetails = true,
    compact = false,
    className,
}: FileViewerProps) {
    const [selectedFile, setSelectedFile] = useState<FileUpload | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    // Download mutation
    const downloadMutation = useMutation({
        mutationFn: ({ fileId, fileName }: { fileId: string; fileName: string }) =>
            downloadFile(fileId, fileName),
        onSuccess: (_, { fileName }) => {
            toast.success(`Đang tải xuống "${fileName}"`);
        },
        onError: (error: any, { fileName }) => {
            toast.error(`Lỗi tải xuống "${fileName}"`, {
                description: error?.response?.data?.message || "Vui lòng thử lại",
            });
        },
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: deleteFile,
        onSuccess: (_, fileId) => {
            toast.success("Đã xóa file thành công!");
            onFileDeleted?.(fileId);
            setShowDeleteDialog(false);
            setSelectedFile(null);
        },
        onError: (error: any) => {
            toast.error("Không thể xóa file", {
                description: error?.response?.data?.message || "Vui lòng thử lại",
            });
        },
    });

    const getFileIcon = (mimeType: string) => {
        if (mimeType.startsWith('image/')) return Image;
        if (mimeType.startsWith('video/')) return Video;
        if (mimeType.startsWith('audio/')) return Music;
        return FileText;
    };

    const getFileType = (mimeType: string) => {
        if (mimeType.startsWith('image/')) return 'image';
        if (mimeType.startsWith('video/')) return 'video';
        if (mimeType.startsWith('audio/')) return 'audio';
        return 'document';
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleDownload = (file: FileUpload) => {
        downloadMutation.mutate({
            fileId: file.id,
            fileName: file.originalFileName,
        });
    };

    const handleDelete = (file: FileUpload) => {
        setSelectedFile(file);
        setShowDeleteDialog(true);
    };

    const confirmDelete = () => {
        if (selectedFile) {
            deleteMutation.mutate(selectedFile.id);
        }
    };

    const copyFileUrl = async (file: FileUpload) => {
        try {
            const url = file.downloadUrl || `${window.location.origin}/api/files/${file.id}/download`;
            await navigator.clipboard.writeText(url);
            toast.success("Đã sao chép URL file!");
        } catch (error) {
            toast.error("Không thể sao chép URL");
        }
    };

    if (files.length === 0) {
        return (
            <div className={cn("text-center py-8 text-gray-500 dark:text-gray-400", className)}>
                <File className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Chưa có file nào</p>
            </div>
        );
    }

    return (
        <div className={cn("space-y-3", className)}>
            {files.map((file) => {
                const FileIcon = getFileIcon(file.mimeType);
                const fileType = getFileType(file.mimeType);

                return (
                    <Card key={file.id} className={cn("transition-shadow hover:shadow-md", compact && "p-2")}>
                        <CardContent className={cn("p-4", compact && "p-3")}>
                            <div className="flex items-center gap-3">
                                {/* File Icon/Thumbnail */}
                                <div className="flex-shrink-0">
                                    {fileType === 'image' && file.thumbnailUrl ? (
                                        <img
                                            src={file.thumbnailUrl}
                                            alt={file.originalFileName}
                                            className={cn(
                                                "object-cover rounded",
                                                compact ? "w-10 h-10" : "w-12 h-12"
                                            )}
                                        />
                                    ) : (
                                        <div className={cn(
                                            "bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center",
                                            compact ? "w-10 h-10" : "w-12 h-12"
                                        )}>
                                            <FileIcon className={cn("text-gray-500", compact ? "h-5 w-5" : "h-6 w-6")} />
                                        </div>
                                    )}
                                </div>

                                {/* File Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className={cn(
                                            "font-medium text-gray-900 dark:text-white truncate",
                                            compact ? "text-sm" : "text-base"
                                        )}>
                                            {file.originalFileName}
                                        </h4>
                                        <Badge
                                            variant={fileType === 'image' ? 'default' : 'secondary'}
                                            className={compact ? "text-xs px-1 py-0" : ""}
                                        >
                                            {fileType}
                                        </Badge>
                                    </div>

                                    <div className={cn(
                                        "flex items-center gap-4 text-gray-500 dark:text-gray-400",
                                        compact ? "text-xs" : "text-sm"
                                    )}>
                                        <span>{formatFileSize(file.fileSize)}</span>
                                        {showDetails && (
                                            <>
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    <span>{formatDate(file.uploadedAt)}</span>
                                                </div>
                                                {file.uploadedBy && (
                                                    <div className="flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        <span>{file.uploadedBy}</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                {showActions && (
                                    <div className="flex items-center gap-1">
                                        {/* Quick Actions */}
                                        <Button
                                            variant="ghost"
                                            size={compact ? "sm" : "default"}
                                            onClick={() => handleDownload(file)}
                                            disabled={downloadMutation.isPending}
                                            className="text-blue-600 hover:text-blue-700"
                                        >
                                            <Download className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
                                        </Button>

                                        {fileType === 'image' && file.downloadUrl && (
                                            <Button
                                                variant="ghost"
                                                size={compact ? "sm" : "default"}
                                                onClick={() => window.open(file.downloadUrl, '_blank')}
                                                className="text-green-600 hover:text-green-700"
                                            >
                                                <Eye className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
                                            </Button>
                                        )}

                                        {/* More Actions Dropdown */}
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size={compact ? "sm" : "default"}>
                                                    <MoreVertical className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleDownload(file)}>
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Tải xuống
                                                </DropdownMenuItem>

                                                {file.downloadUrl && (
                                                    <DropdownMenuItem onClick={() => window.open(file.downloadUrl, '_blank')}>
                                                        <ExternalLink className="h-4 w-4 mr-2" />
                                                        Mở trong tab mới
                                                    </DropdownMenuItem>
                                                )}

                                                <DropdownMenuItem onClick={() => copyFileUrl(file)}>
                                                    <Copy className="h-4 w-4 mr-2" />
                                                    Sao chép URL
                                                </DropdownMenuItem>

                                                <DropdownMenuItem>
                                                    <Share2 className="h-4 w-4 mr-2" />
                                                    Chia sẻ
                                                </DropdownMenuItem>

                                                <DropdownMenuSeparator />

                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(file)}
                                                    className="text-red-600 dark:text-red-400"
                                                >
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Xóa file
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                );
            })}

            {/* Delete Confirmation Dialog */}
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xóa file</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc chắn muốn xóa file "{selectedFile?.originalFileName}"?
                            Hành động này không thể hoàn tác.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                            Hủy
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? "Đang xóa..." : "Xóa file"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}




