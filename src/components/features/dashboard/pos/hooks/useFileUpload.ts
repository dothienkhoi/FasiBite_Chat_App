"use client";

import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { PostNotifications } from '../components/NotificationCenter';

export interface UploadedFile {
    name: string;
    type: string;
    size: string;
    url: string;
    thumbnail?: string;
}

export function useFileUpload() {
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

    const handleFileUpload = useCallback((
        event: React.ChangeEvent<HTMLInputElement>,
        fileType: 'image' | 'video' | 'file'
    ) => {
        const files = event.target.files;
        if (!files) return;

        // Get current counts
        const currentImages = uploadedFiles.filter(f => f.type.startsWith('image/')).length;
        const currentVideos = uploadedFiles.filter(f => f.type.startsWith('video/')).length;
        const currentFiles = uploadedFiles.filter(f => !f.type.startsWith('image/') && !f.type.startsWith('video/')).length;

        // Set limits
        const MAX_IMAGES = 10;
        const MAX_VIDEOS = 3;
        const MAX_FILES = 5;

        // Check limits for each type
        const newFiles = Array.from(files);

        // Check if user is trying to upload too many files at once
        if (newFiles.length > 5) {
            PostNotifications.tooManyFilesAtOnce(
                fileType === 'image' ? 'ảnh' : fileType === 'video' ? 'video' : 'file đính kèm',
                newFiles.length,
                5
            );
            event.target.value = '';
            return;
        }

        if (fileType === 'image') {
            if (currentImages + newFiles.length > MAX_IMAGES) {
                PostNotifications.fileLimitExceeded('ảnh', MAX_IMAGES, currentImages);
                event.target.value = '';
                return;
            }
            // Warning when approaching limit (80% full)
            if (currentImages + newFiles.length >= Math.floor(MAX_IMAGES * 0.8) && currentImages < Math.floor(MAX_IMAGES * 0.8)) {
                PostNotifications.fileLimitWarning('ảnh', MAX_IMAGES, currentImages + newFiles.length);
            }
        } else if (fileType === 'video') {
            if (currentVideos + newFiles.length > MAX_VIDEOS) {
                PostNotifications.fileLimitExceeded('video', MAX_VIDEOS, currentVideos);
                event.target.value = '';
                return;
            }
            // Warning when approaching limit (usually 2 out of 3 videos)
            if (currentVideos + newFiles.length >= MAX_VIDEOS - 1 && currentVideos < MAX_VIDEOS - 1) {
                PostNotifications.fileLimitWarning('video', MAX_VIDEOS, currentVideos + newFiles.length);
            }
        } else if (fileType === 'file') {
            if (currentFiles + newFiles.length > MAX_FILES) {
                PostNotifications.fileLimitExceeded('file đính kèm', MAX_FILES, currentFiles);
                event.target.value = '';
                return;
            }
            // Warning when approaching limit (80% full)
            if (currentFiles + newFiles.length >= Math.floor(MAX_FILES * 0.8) && currentFiles < Math.floor(MAX_FILES * 0.8)) {
                PostNotifications.fileLimitWarning('file đính kèm', MAX_FILES, currentFiles + newFiles.length);
            }
        }

        // Validate file size (max 10MB per file)
        const maxSize = 10 * 1024 * 1024; // 10MB
        const validFiles = Array.from(files).filter(file => {
            // Check file size first
            if (file.size > maxSize) {
                PostNotifications.fileSizeExceeded('10MB');
                return false;
            }

            // Flexible type validation - allow mixed content but show appropriate messages
            if (fileType === 'image' && !file.type.startsWith('image/')) {
                if (file.type.startsWith('video/')) {
                    PostNotifications.fileUploadErrorGeneral(`File "${file.name}" là video, nhưng bạn đang ở phần tải ảnh. Vui lòng chuyển sang phần video hoặc chọn file ảnh.`);
                } else {
                    PostNotifications.fileUploadErrorGeneral(`File "${file.name}" không phải là ảnh. Vui lòng chọn file ảnh (JPG, PNG, GIF, WebP).`);
                }
                return false;
            }

            if (fileType === 'video' && !file.type.startsWith('video/')) {
                if (file.type.startsWith('image/')) {
                    PostNotifications.fileUploadErrorGeneral(`File "${file.name}" là ảnh, nhưng bạn đang ở phần tải video. Vui lòng chuyển sang phần ảnh hoặc chọn file video.`);
                } else {
                    PostNotifications.fileUploadErrorGeneral(`File "${file.name}" không phải là video. Vui lòng chọn file video (MP4, MOV, WebM, AVI, OGG).`);
                }
                return false;
            }

            // For 'file' type, accept any non-image/video files
            if (fileType === 'file' && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
                PostNotifications.fileUploadErrorGeneral(`File "${file.name}" là ${file.type.startsWith('image/') ? 'ảnh' : 'video'}. Vui lòng chuyển sang phần tương ứng hoặc chọn file khác.`);
                return false;
            }

            return true;
        });

        if (validFiles.length === 0) {
            event.target.value = '';
            return;
        }

        // Process valid files
        validFiles.forEach((file, index) => {
            if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');

                video.onloadedmetadata = () => {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    video.currentTime = Math.min(1, video.duration * 0.1); // Seek to 1 second or 10%
                };

                video.onseeked = () => {
                    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.7);

                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const newFile: UploadedFile = {
                            name: file.name,
                            type: file.type,
                            size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
                            url: e.target?.result as string,
                            thumbnail: thumbnailUrl // Store thumbnail
                        };
                        setUploadedFiles(prev => [...prev, newFile]);
                        PostNotifications.fileUploaded(file.name, 'video');
                    };
                    reader.onerror = () => {
                        PostNotifications.fileUploadError(`Không thể đọc file "${file.name}"`);
                    };
                    reader.readAsDataURL(file);
                };

                video.onerror = () => {
                    // Fallback if thumbnail generation fails
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const newFile: UploadedFile = {
                            name: file.name,
                            type: file.type,
                            size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
                            url: e.target?.result as string
                        };
                        setUploadedFiles(prev => [...prev, newFile]);
                        PostNotifications.fileUploaded(file.name, 'video');
                    };
                    reader.readAsDataURL(file);
                };

                video.src = URL.createObjectURL(file);
            } else {
                // Handle images and other files normally
                const reader = new FileReader();
                reader.onload = (e) => {
                    const newFile: UploadedFile = {
                        name: file.name,
                        type: file.type,
                        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
                        url: e.target?.result as string
                    };
                    setUploadedFiles(prev => [...prev, newFile]);
                    const fileTypeText = file.type.startsWith('image/') ? 'image' : 'file';
                    PostNotifications.fileUploaded(file.name, fileTypeText as 'image' | 'video' | 'file');
                };
                reader.onerror = () => {
                    PostNotifications.fileUploadError(`Không thể đọc file "${file.name}"`);
                };
                reader.readAsDataURL(file);
            }
        });

        // Reset input
        event.target.value = '';
    }, [uploadedFiles]);

    const removeUploadedFile = useCallback((index: number) => {
        setUploadedFiles(prev => {
            const fileToRemove = prev[index];
            const updatedFiles = prev.filter((_, i) => i !== index);

            // Show notification about removed file
            if (fileToRemove) {
                const fileTypeText = fileToRemove.type.startsWith('image/') ? 'ảnh' :
                    fileToRemove.type.startsWith('video/') ? 'video' : 'file đính kèm';
                toast.success(`🗑️ Đã xóa ${fileTypeText}: ${fileToRemove.name}`);

                // Show updated counts
                const newImageCount = updatedFiles.filter(f => f.type.startsWith('image/')).length;
                const newVideoCount = updatedFiles.filter(f => f.type.startsWith('video/')).length;
                const newFileCount = updatedFiles.filter(f => !f.type.startsWith('image/') && !f.type.startsWith('video/')).length;
                console.log(`📊 Còn lại: ${newImageCount}/10 ảnh, ${newVideoCount}/3 video, ${newFileCount}/5 file đính kèm`);
            }

            return updatedFiles;
        });
    }, []);

    const clearAllFiles = useCallback(() => {
        setUploadedFiles(prev => {
            const imageCount = prev.filter(f => f.type.startsWith('image/')).length;
            const videoCount = prev.filter(f => f.type.startsWith('video/')).length;
            const fileCount = prev.filter(f => !f.type.startsWith('image/') && !f.type.startsWith('video/')).length;

            toast.success(`🗑️ Đã xóa tất cả file!`, {
                description: `Đã xóa ${imageCount} ảnh, ${videoCount} video, ${fileCount} file đính kèm`
            });

            return [];
        });
    }, []);

    const resetFiles = useCallback(() => {
        setUploadedFiles([]);
    }, []);

    const getImages = useCallback(() => {
        return uploadedFiles
            .filter(file => file.type.startsWith('image/'))
            .map(file => file.url);
    }, [uploadedFiles]);

    const getVideos = useCallback(() => {
        return uploadedFiles
            .filter(file => file.type.startsWith('video/'))
            .map(file => ({
                name: file.name,
                type: file.type,
                size: file.size,
                url: file.url,
                thumbnail: file.thumbnail
            }));
    }, [uploadedFiles]);

    const getFiles = useCallback(() => {
        return uploadedFiles
            .filter(file => !file.type.startsWith('image/') && !file.type.startsWith('video/'))
            .map(file => ({
                name: file.name,
                type: file.type,
                size: file.size,
                url: file.url
            }));
    }, [uploadedFiles]);

    return {
        uploadedFiles,
        handleFileUpload,
        removeUploadedFile,
        clearAllFiles,
        resetFiles,
        getImages,
        getVideos,
        getFiles
    };
}

