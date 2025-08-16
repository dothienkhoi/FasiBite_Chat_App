"use client";

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Send,
    Paperclip,
    Smile,
    Image,
    File,
    Mic,
    Video,
    X,
    Play,
    FileText,
    BarChart3,
    AtSign
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';
import { PollDialog } from './PollDialog';
import { MentionSuggestions } from './MentionSuggestions';
import { useMentionSuggestions } from '@/hooks/useMentionSuggestions';
import { MentionSuggestion } from '@/services/mentionService';

interface AttachmentFile {
    file: File;
    preview?: string;
    type: 'image' | 'video' | 'file';
    size: number;
}

interface MessageInputProps {
    conversationId: string;
    onSendMessage: (content: string) => Promise<void>;
    onSendFiles?: (files: AttachmentFile[]) => Promise<void>;
    conversationIdNumber?: number; // For poll creation
    onPollCreated?: (pollData: any) => void;
    groupId?: string; // For mention suggestions
}

export function MessageInput({
    conversationId,
    onSendMessage,
    onSendFiles,
    conversationIdNumber,
    onPollCreated,
    groupId
}: MessageInputProps) {
    const { accessToken } = useAuthStore();
    const [message, setMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<AttachmentFile[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [showPollDialog, setShowPollDialog] = useState(false);
    const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
    const [mentionSearchValue, setMentionSearchValue] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Mention suggestions hook
    const { suggestions, isLoading: isLoadingMentions, error: mentionError, searchSuggestions } = useMentionSuggestions(groupId || null);

    // File size limits (25MB as per API docs)
    const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
    const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB for images
    const MAX_VIDEO_SIZE = 25 * 1024 * 1024; // 25MB for videos

    const handleSendMessage = async () => {
        if ((message.trim() || selectedFiles.length > 0) && !isSending && !isUploading) {
            setIsSending(true);
            setIsUploading(true);

            try {
                // Send text message if any
                if (message.trim()) {
                    await onSendMessage(message.trim());
                }

                // Send files if any
                if (selectedFiles.length > 0 && onSendFiles) {
                    await onSendFiles(selectedFiles);
                }

                // Clear everything after successful send
                setMessage('');
                setSelectedFiles([]);
                setIsTyping(false);
            } catch (error) {
                console.error('Error sending message:', error);
                toast.error('Có lỗi khi gửi tin nhắn');
            } finally {
                setIsSending(false);
                setIsUploading(false);
            }
        }
    };

    const handleKeyPress = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            await handleSendMessage();
        }
    };

    const validateFile = (file: File, type: 'image' | 'video' | 'file'): string | null => {
        // Check file size
        const maxSize = type === 'image' ? MAX_IMAGE_SIZE : type === 'video' ? MAX_VIDEO_SIZE : MAX_FILE_SIZE;
        if (file.size > maxSize) {
            const maxSizeMB = Math.round(maxSize / (1024 * 1024));
            return `File quá lớn. Kích thước tối đa: ${maxSizeMB}MB`;
        }

        // Check file type
        if (type === 'image' && !file.type.startsWith('image/')) {
            return 'Chỉ được chọn file ảnh';
        }
        if (type === 'video' && !file.type.startsWith('video/')) {
            return 'Chỉ được chọn file video';
        }

        return null;
    };

    const createFilePreview = (file: File, type: 'image' | 'video'): Promise<string> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                resolve(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        });
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const newFiles: AttachmentFile[] = [];
        const currentType = event.target.accept === 'image/*' ? 'image' :
            event.target.accept === 'video/*' ? 'video' : 'file';

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const error = validateFile(file, currentType);

            if (error) {
                toast.error(error);
                continue;
            }

            const attachmentFile: AttachmentFile = {
                file,
                type: currentType,
                size: file.size
            };

            // Create preview for images and videos
            if (currentType === 'image' || currentType === 'video') {
                attachmentFile.preview = await createFilePreview(file, currentType);
            }

            newFiles.push(attachmentFile);
        }

        if (newFiles.length > 0) {
            setSelectedFiles(prev => [...prev, ...newFiles]);
            toast.success(`Đã chọn ${newFiles.length} file`);
        }

        setShowAttachmentMenu(false);
        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleImageUpload = () => {
        if (fileInputRef.current) {
            fileInputRef.current.accept = 'image/*';
            fileInputRef.current.multiple = true;
            fileInputRef.current.click();
        }
    };

    const handleFileSelect = () => {
        if (fileInputRef.current) {
            fileInputRef.current.accept = '*/*';
            fileInputRef.current.multiple = true;
            fileInputRef.current.click();
        }
    };

    const handleVideoUpload = () => {
        if (fileInputRef.current) {
            fileInputRef.current.accept = 'video/*';
            fileInputRef.current.multiple = false; // Only 1 video per call as per API
            fileInputRef.current.click();
        }
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const toggleAttachmentMenu = () => {
        setShowAttachmentMenu(!showAttachmentMenu);
    };

    // Mention handling
    const handleMentionSelect = (suggestion: MentionSuggestion) => {
        const mentionText = `@${suggestion.fullName}`;
        const cursorPosition = inputRef.current?.selectionStart || 0;
        const beforeCursor = message.slice(0, cursorPosition);
        const afterCursor = message.slice(cursorPosition);

        // Find the last @ symbol before cursor
        const lastAtIndex = beforeCursor.lastIndexOf('@');
        if (lastAtIndex !== -1) {
            const newMessage = beforeCursor.slice(0, lastAtIndex) + mentionText + ' ' + afterCursor;
            setMessage(newMessage);

            // Set cursor position after mention
            setTimeout(() => {
                if (inputRef.current) {
                    const newPosition = lastAtIndex + mentionText.length + 1;
                    inputRef.current.setSelectionRange(newPosition, newPosition);
                    inputRef.current.focus();
                }
            }, 0);
        }

        setShowMentionSuggestions(false);
        setMentionSearchValue('');
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage(value);
        setIsTyping(value.length > 0);

        // Check for @ symbol to show mention suggestions
        const cursorPosition = e.target.selectionStart || 0;
        const beforeCursor = value.slice(0, cursorPosition);
        const lastAtIndex = beforeCursor.lastIndexOf('@');

        if (lastAtIndex !== -1 && lastAtIndex < cursorPosition) {
            const searchTerm = beforeCursor.slice(lastAtIndex + 1);
            setMentionSearchValue(searchTerm);
            searchSuggestions(searchTerm);
            setShowMentionSuggestions(true);
        } else {
            setShowMentionSuggestions(false);
            setMentionSearchValue('');
        }
    };

    const handleMentionClose = () => {
        setShowMentionSuggestions(false);
        setMentionSearchValue('');
    };

    // Close attachment menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showAttachmentMenu) {
                const target = event.target as Element;
                if (!target.closest('.attachment-menu-container')) {
                    setShowAttachmentMenu(false);
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showAttachmentMenu]);

    return (
        <div className="bg-white dark:bg-gray-800 p-4 flex-shrink-0">
            {/* File Preview Section */}
            {selectedFiles.length > 0 && (
                <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Files đã chọn ({selectedFiles.length})
                        </h4>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedFiles([])}
                            className="h-6 w-6 p-0 text-gray-500 hover:text-red-500"
                        >
                            <X className="h-3 w-3" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {selectedFiles.map((file, index) => (
                            <div key={index} className="relative group">
                                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-600 border border-gray-200 dark:border-gray-500">
                                    {file.type === 'image' && file.preview ? (
                                        <img
                                            src={file.preview}
                                            alt={file.file.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : file.type === 'video' && file.preview ? (
                                        <div className="relative w-full h-full">
                                            <video
                                                src={file.preview}
                                                className="w-full h-full object-cover"
                                                muted
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                <Play className="h-6 w-6 text-white" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <FileText className="h-8 w-8 text-gray-400" />
                                        </div>
                                    )}
                                </div>

                                {/* Remove button */}
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeFile(index)}
                                    className="absolute -top-1 -right-1 h-5 w-5 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="h-2.5 w-2.5" />
                                </Button>

                                {/* File name */}
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">
                                    {file.file.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex items-end space-x-2">
                {/* Attachment Button */}
                <div className="relative flex-shrink-0 attachment-menu-container">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleAttachmentMenu}
                        className={`p-2 transition-colors ${showAttachmentMenu
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                    >
                        <Paperclip className="h-4 w-4" />
                    </Button>

                    {/* Attachment Menu */}
                    {showAttachmentMenu && (
                        <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-3 min-w-[200px] z-50 animate-in slide-in-from-bottom-2 duration-200">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100 dark:border-gray-700">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    Đính kèm file
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowAttachmentMenu(false)}
                                    className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>

                            {/* Attachment Options */}
                            <div className="grid grid-cols-3 gap-2">
                                {/* Image */}
                                <Button
                                    variant="ghost"
                                    onClick={handleImageUpload}
                                    className="flex flex-col items-center gap-2 p-3 h-auto hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                                >
                                    <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-red-400 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                                        <Image className="h-5 w-5 text-white" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                        Ảnh
                                    </span>
                                </Button>

                                {/* Video */}
                                <Button
                                    variant="ghost"
                                    onClick={handleVideoUpload}
                                    className="flex flex-col items-center gap-2 p-3 h-auto hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                                >
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                                        <Video className="h-5 w-5 text-white" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                        Video
                                    </span>
                                </Button>

                                {/* File */}
                                <Button
                                    variant="ghost"
                                    onClick={handleFileSelect}
                                    className="flex flex-col items-center gap-2 p-3 h-auto hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                                >
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                                        <File className="h-5 w-5 text-white" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                        File
                                    </span>
                                </Button>

                                {/* Poll */}
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowPollDialog(true)}
                                    className="flex flex-col items-center gap-2 p-3 h-auto hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                                >
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-indigo-400 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                                        <BarChart3 className="h-5 w-5 text-white" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                        Bình chọn
                                    </span>
                                </Button>

                                {/* Mention */}
                                {groupId && (
                                    <Button
                                        variant="ghost"
                                        onClick={() => {
                                            setMessage(prev => prev + '@');
                                            setShowMentionSuggestions(true);
                                            setTimeout(() => inputRef.current?.focus(), 100);
                                        }}
                                        className="flex flex-col items-center gap-2 p-3 h-auto hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-105 group"
                                    >
                                        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-400 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                                            <AtSign className="h-5 w-5 text-white" />
                                        </div>
                                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Mention
                                        </span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Message Input */}
                <div className="flex-1 relative min-w-0">
                    <Input
                        ref={inputRef}
                        value={message}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        placeholder="Nhập tin nhắn... (Gõ @ để mention)"
                        className="pr-20 min-h-[40px]"
                    />

                    {/* Mention Suggestions */}
                    {showMentionSuggestions && groupId && (
                        <MentionSuggestions
                            suggestions={suggestions}
                            isLoading={isLoadingMentions}
                            error={mentionError}
                            onSelect={handleMentionSelect}
                            onClose={handleMentionClose}
                            searchValue={mentionSearchValue}
                            onSearchChange={setMentionSearchValue}
                        />
                    )}

                    {/* Emoji Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => {
                            // TODO: Show emoji picker
                            console.log('Show emoji picker');
                        }}
                    >
                        <Smile className="h-4 w-4" />
                    </Button>
                </div>

                {/* Send Button */}
                <Button
                    onClick={handleSendMessage}
                    disabled={(!message.trim() && selectedFiles.length === 0) || isSending || isUploading}
                    className="px-4 flex-shrink-0 bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50"
                >
                    {isSending || isUploading ? (
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <Send className="h-4 w-4" />
                    )}
                </Button>

                {/* Voice Message Button */}
                <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 flex-shrink-0 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => {
                        // TODO: Implement voice recording
                        console.log('Start voice recording');
                    }}
                >
                    <Mic className="h-4 w-4" />
                </Button>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                className="hidden"
            />

            {/* Typing indicator */}
            {isTyping && (
                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Đang nhập...
                </div>
            )}

            {/* Poll Dialog */}
            {conversationIdNumber && (
                <PollDialog
                    isOpen={showPollDialog}
                    onClose={() => setShowPollDialog(false)}
                    conversationId={conversationIdNumber}
                    accessToken={accessToken}
                    onPollCreated={onPollCreated}
                />
            )}
        </div>
    );
}
