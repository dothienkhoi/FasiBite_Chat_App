"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Upload,
    File,
    Image,
    Video,
    Music,
    FileText,
    Download,
    Trash2,
    Eye,
    BarChart3,
    FolderOpen,
} from "lucide-react";

import { FileUpload } from "@/components/ui/file-upload";
import { FileViewer } from "@/components/ui/file-viewer";
import { TipTapEditor } from "@/components/ui/tiptap-editor";
import { FileUpload as FileUploadType } from "@/types/group.types";

export default function AdminFilesPage() {
    const [uploadedFiles, setUploadedFiles] = useState<FileUploadType[]>([]);
    const [editorContent, setEditorContent] = useState("");
    const [editorFiles, setEditorFiles] = useState<FileUploadType[]>([]);

    const handleFilesUploaded = (files: FileUploadType[]) => {
        setUploadedFiles(prev => [...prev, ...files]);
    };

    const handleFileDeleted = (fileId: string) => {
        setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
    };

    const handleEditorFilesUploaded = (files: FileUploadType[]) => {
        setEditorFiles(prev => [...prev, ...files]);
    };

    const handleEditorFileRemoved = (fileId: string) => {
        setEditorFiles(prev => prev.filter(f => f.id !== fileId));
    };

    // Mock file statistics
    const fileStats = {
        total: uploadedFiles.length + editorFiles.length,
        images: [...uploadedFiles, ...editorFiles].filter(f => f.mimeType.startsWith('image/')).length,
        videos: [...uploadedFiles, ...editorFiles].filter(f => f.mimeType.startsWith('video/')).length,
        documents: [...uploadedFiles, ...editorFiles].filter(f => !f.mimeType.startsWith('image/') && !f.mimeType.startsWith('video/')).length,
        totalSize: [...uploadedFiles, ...editorFiles].reduce((acc, f) => acc + f.fileSize, 0),
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Quản lý Files
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Upload, quản lý và chia sẻ files trong hệ thống
                    </p>
                </div>
            </div>

            {/* File Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <FolderOpen className="h-8 w-8 text-blue-600" />
                            <div>
                                <p className="text-sm text-gray-500">Tổng files</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{fileStats.total}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Image className="h-8 w-8 text-green-600" />
                            <div>
                                <p className="text-sm text-gray-500">Hình ảnh</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{fileStats.images}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Video className="h-8 w-8 text-purple-600" />
                            <div>
                                <p className="text-sm text-gray-500">Video</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{fileStats.videos}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <FileText className="h-8 w-8 text-orange-600" />
                            <div>
                                <p className="text-sm text-gray-500">Tài liệu</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{fileStats.documents}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <BarChart3 className="h-8 w-8 text-red-600" />
                            <div>
                                <p className="text-sm text-gray-500">Tổng dung lượng</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatFileSize(fileStats.totalSize)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content */}
            <Tabs defaultValue="upload" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="upload">Upload Files</TabsTrigger>
                    <TabsTrigger value="editor">Rich Text Editor</TabsTrigger>
                    <TabsTrigger value="gallery">File Gallery</TabsTrigger>
                    <TabsTrigger value="management">File Management</TabsTrigger>
                </TabsList>

                {/* Upload Tab */}
                <TabsContent value="upload" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="h-5 w-5" />
                                Upload Files
                            </CardTitle>
                            <CardDescription>
                                Upload files đơn lẻ hoặc nhiều files cùng lúc
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Single File Upload */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Upload đơn lẻ</h3>
                                    <FileUpload
                                        multiple={false}
                                        maxFiles={1}
                                        maxFileSize={5}
                                        onFilesUploaded={handleFilesUploaded}
                                    />
                                </div>

                                {/* Multiple Files Upload */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Upload nhiều files</h3>
                                    <FileUpload
                                        multiple={true}
                                        maxFiles={5}
                                        maxFileSize={10}
                                        onFilesUploaded={handleFilesUploaded}
                                    />
                                </div>
                            </div>

                            {/* Conversation Files Upload */}
                            <div className="mt-6 pt-6 border-t">
                                <h3 className="text-lg font-semibold mb-4">Upload cho Conversation</h3>
                                <FileUpload
                                    conversationId="conversation-123"
                                    multiple={true}
                                    maxFiles={10}
                                    maxFileSize={20}
                                    onFilesUploaded={handleFilesUploaded}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Rich Text Editor Tab */}
                <TabsContent value="editor" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Rich Text Editor với File Upload</CardTitle>
                            <CardDescription>
                                TipTap editor tích hợp upload files và preview
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <TipTapEditor
                                content={editorContent}
                                onChange={setEditorContent}
                                placeholder="Viết nội dung và đính kèm files..."
                                className="min-h-[400px]"
                                onFilesUploaded={handleEditorFilesUploaded}
                                attachedFiles={editorFiles}
                                onFileRemoved={handleEditorFileRemoved}
                                allowFileUpload={true}
                            />

                            {/* Preview Content */}
                            {editorContent && (
                                <div className="mt-6 pt-6 border-t">
                                    <h4 className="font-semibold mb-2">Preview nội dung:</h4>
                                    <div
                                        className="prose dark:prose-invert max-w-none p-4 bg-gray-50 dark:bg-gray-800 rounded"
                                        dangerouslySetInnerHTML={{ __html: editorContent }}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* File Gallery Tab */}
                <TabsContent value="gallery" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Eye className="h-5 w-5" />
                                File Gallery
                            </CardTitle>
                            <CardDescription>
                                Xem và quản lý tất cả files đã upload
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {uploadedFiles.length === 0 ? (
                                <div className="text-center py-12">
                                    <File className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400">
                                        Chưa có files nào được upload
                                    </p>
                                    <p className="text-sm text-gray-400 mt-2">
                                        Hãy upload files ở tab "Upload Files"
                                    </p>
                                </div>
                            ) : (
                                <FileViewer
                                    files={uploadedFiles}
                                    onFileDeleted={handleFileDeleted}
                                    showActions={true}
                                    showDetails={true}
                                    compact={false}
                                />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* File Management Tab */}
                <TabsContent value="management" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>File Management</CardTitle>
                            <CardDescription>
                                Quản lý files nâng cao với filtering và bulk actions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                {/* Filter Options */}
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline" className="cursor-pointer hover:bg-blue-50">
                                        <Image className="h-3 w-3 mr-1" />
                                        Hình ảnh ({fileStats.images})
                                    </Badge>
                                    <Badge variant="outline" className="cursor-pointer hover:bg-purple-50">
                                        <Video className="h-3 w-3 mr-1" />
                                        Video ({fileStats.videos})
                                    </Badge>
                                    <Badge variant="outline" className="cursor-pointer hover:bg-orange-50">
                                        <FileText className="h-3 w-3 mr-1" />
                                        Tài liệu ({fileStats.documents})
                                    </Badge>
                                </div>

                                {/* Bulk Actions */}
                                <div className="flex gap-2 p-4 bg-gray-50 dark:bg-gray-800 rounded">
                                    <Button variant="outline" size="sm">
                                        <Download className="h-4 w-4 mr-2" />
                                        Download All
                                    </Button>
                                    <Button variant="outline" size="sm" className="text-red-600">
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Delete Selected
                                    </Button>
                                </div>

                                {/* Compact File List */}
                                <div className="space-y-2">
                                    <h4 className="font-semibold">All Files ({fileStats.total})</h4>
                                    <FileViewer
                                        files={[...uploadedFiles, ...editorFiles]}
                                        onFileDeleted={(fileId) => {
                                            handleFileDeleted(fileId);
                                            handleEditorFileRemoved(fileId);
                                        }}
                                        showActions={true}
                                        showDetails={true}
                                        compact={true}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* API Integration Info */}
            <Card>
                <CardHeader>
                    <CardTitle>API Integration Status</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <h4 className="font-semibold text-green-600">✅ Đã tích hợp:</h4>
                            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                <li>• Upload file đơn lẻ (POST /api/Files)</li>
                                <li>• Upload nhiều files cho conversation (POST /api/Files/conversations/{id}/files)</li>
                                <li>• Download file với blob response</li>
                                <li>• Delete file với xác nhận</li>
                                <li>• Preview files (images, videos, documents)</li>
                                <li>• Drag & drop file upload</li>
                                <li>• Progress tracking và error handling</li>
                                <li>• File type validation và size limits</li>
                            </ul>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold text-blue-600">🎯 Components:</h4>
                            <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                <li>• FileUpload - Universal upload component</li>
                                <li>• FileViewer - File display và management</li>
                                <li>• TipTap Editor với file attachment</li>
                                <li>• MessageInput với file upload dialog</li>
                                <li>• CreatePostDialog với file integration</li>
                                <li>• Progress component cho upload status</li>
                                <li>• Responsive design cho mobile/desktop</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}




