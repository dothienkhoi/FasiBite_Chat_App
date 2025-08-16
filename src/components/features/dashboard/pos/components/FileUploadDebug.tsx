"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Upload,
    File,
    AlertCircle,
    CheckCircle2,
    X,
    Info,
    FileX
} from "lucide-react";
import { toast } from "sonner";
import { uploadFile } from "@/lib/api-client";

export function FileUploadDebug() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setUploadResult(null);
            setError(null);
            setUploadProgress(0);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            toast.error("Vui lòng chọn file");
            return;
        }

        setUploading(true);
        setError(null);
        setUploadProgress(0);

        try {
            // Simulate progress
            const progressInterval = setInterval(() => {
                setUploadProgress(prev => {
                    if (prev >= 90) {
                        clearInterval(progressInterval);
                        return 90;
                    }
                    return prev + 10;
                });
            }, 200);

            const result = await uploadFile(selectedFile);

            clearInterval(progressInterval);
            setUploadProgress(100);
            setUploadResult(result);

            toast.success("Upload thành công!", {
                description: `File "${selectedFile.name}" đã được upload`
            });

        } catch (err: any) {
            setError(err.message || "Upload thất bại");
            setUploadProgress(0);

            toast.error("Upload thất bại", {
                description: err.message || "Có lỗi xảy ra khi upload file"
            });
        } finally {
            setUploading(false);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileTypeCategory = (type: string) => {
        if (type.startsWith('image/')) return { category: 'Image', color: 'bg-green-500' };
        if (type.startsWith('video/')) return { category: 'Video', color: 'bg-blue-500' };
        if (type.startsWith('application/pdf')) return { category: 'PDF', color: 'bg-red-500' };
        if (type.includes('word') || type.includes('document')) return { category: 'Document', color: 'bg-blue-600' };
        if (type.includes('excel') || type.includes('sheet')) return { category: 'Spreadsheet', color: 'bg-green-600' };
        return { category: 'Other', color: 'bg-gray-500' };
    };

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    File Upload Debug Tool
                </CardTitle>
                <CardDescription>
                    Test file upload functionality and debug issues
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* File Selection */}
                <div className="space-y-3">
                    <label className="block">
                        <span className="text-sm font-medium">Select File:</span>
                        <Input
                            type="file"
                            onChange={handleFileSelect}
                            className="mt-1"
                            accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
                        />
                    </label>
                </div>

                {/* File Info */}
                {selectedFile && (
                    <Card className="bg-gray-50 dark:bg-gray-900">
                        <CardContent className="pt-4">
                            <div className="flex items-start gap-3">
                                <File className="h-8 w-8 text-blue-500 flex-shrink-0 mt-1" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <p className="font-medium truncate">{selectedFile.name}</p>
                                        <Badge
                                            className={`${getFileTypeCategory(selectedFile.type).color} text-white`}
                                        >
                                            {getFileTypeCategory(selectedFile.type).category}
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                                        <div>
                                            <span className="font-medium">Size:</span> {formatFileSize(selectedFile.size)}
                                        </div>
                                        <div>
                                            <span className="font-medium">Type:</span> {selectedFile.type}
                                        </div>
                                        <div>
                                            <span className="font-medium">Last Modified:</span> {new Date(selectedFile.lastModified).toLocaleDateString()}
                                        </div>
                                        <div>
                                            <span className="font-medium">Max Size:</span> 10MB
                                        </div>
                                    </div>

                                    {/* File Validation */}
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center gap-2">
                                            {selectedFile.size <= 10 * 1024 * 1024 ? (
                                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <X className="h-4 w-4 text-red-500" />
                                            )}
                                            <span className="text-sm">
                                                Size validation {selectedFile.size <= 10 * 1024 * 1024 ? 'passed' : 'failed'}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {[
                                                'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
                                                'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo',
                                                'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                                'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                                                'text/plain', 'text/csv'
                                            ].includes(selectedFile.type) ? (
                                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <X className="h-4 w-4 text-red-500" />
                                            )}
                                            <span className="text-sm">
                                                File type validation {[
                                                    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
                                                    'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo',
                                                    'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                                    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                                                    'text/plain', 'text/csv'
                                                ].includes(selectedFile.type) ? 'passed' : 'failed'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Upload Progress */}
                {uploading && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <span>Uploading...</span>
                            <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} className="h-2" />
                    </div>
                )}

                {/* Upload Button */}
                <Button
                    onClick={handleUpload}
                    disabled={!selectedFile || uploading}
                    className="w-full"
                >
                    {uploading ? "Uploading..." : "Upload File"}
                </Button>

                {/* Error Display */}
                {error && (
                    <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
                        <CardContent className="pt-4">
                            <div className="flex items-start gap-2">
                                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-medium text-red-700 dark:text-red-400">Upload Error</p>
                                    <p className="text-sm text-red-600 dark:text-red-300 mt-1">{error}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Success Result */}
                {uploadResult && (
                    <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
                        <CardContent className="pt-4">
                            <div className="flex items-start gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <p className="font-medium text-green-700 dark:text-green-400">Upload Successful</p>
                                    <pre className="text-xs text-green-600 dark:text-green-300 mt-2 bg-green-100 dark:bg-green-900/30 p-2 rounded overflow-auto">
                                        {JSON.stringify(uploadResult, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Debug Info */}
                <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
                    <CardContent className="pt-4">
                        <div className="flex items-start gap-2">
                            <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                                <p className="font-medium mb-2">Debug Tips:</p>
                                <ul className="space-y-1 text-xs">
                                    <li>• Check browser console for detailed error logs</li>
                                    <li>• Verify authentication token is valid</li>
                                    <li>• Ensure file meets size and type requirements</li>
                                    <li>• Check API endpoint '/Files' is accessible</li>
                                    <li>• Verify server accepts multipart/form-data</li>
                                </ul>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}
