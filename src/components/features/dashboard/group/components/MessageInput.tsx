"use client";

import { useState, useRef, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    Send,
    Paperclip,
    Smile,
    Mic,
    X,
    Image as ImageIcon,
    Video,
    Upload
} from "lucide-react";
import { GroupMember, GroupMessage } from "../types/group.types";

export interface MessageInputProps {
    placeholder?: string;
    onSend: (content: string, files?: File[]) => void;
    onFileUpload?: (event: ChangeEvent<HTMLInputElement>) => void;
    onEmojiSelect?: (emoji: string) => void;
    members?: GroupMember[];
    replyToMessage?: GroupMessage | null;
    onCancelReply?: () => void;
    disabled?: boolean;
}

export function MessageInput({
    placeholder = "Nhập tin nhắn...",
    onSend,
    onFileUpload,
    onEmojiSelect,
    members = [],
    replyToMessage,
    onCancelReply,
    disabled = false
}: MessageInputProps) {
    const [message, setMessage] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [showFilePopup, setShowFilePopup] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const videoInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSend = () => {
        if (message.trim()) {
            onSend(message.trim());
            setMessage("");
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileClick = () => {
        setShowFilePopup(!showFilePopup);
    };

    const handleFileTypeClick = (type: string) => {
        setShowFilePopup(false);
        switch (type) {
            case 'image':
                imageInputRef.current?.click();
                break;
            case 'video':
                videoInputRef.current?.click();
                break;
            case 'file':
                fileInputRef.current?.click();
                break;
        }
    };

    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);

        // Auto-resize textarea
        const textarea = e.target;
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    };

    const toggleRecording = () => {
        setIsRecording(!isRecording);
        // TODO: Implement voice recording logic
    };

    const fileOptions = [
        {
            type: 'image',
            icon: ImageIcon,
            label: 'Ảnh',
            color: 'text-green-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20',
            borderColor: 'border-green-200 dark:border-green-800'
        },
        {
            type: 'video',
            icon: Video,
            label: 'Video',
            color: 'text-purple-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20',
            borderColor: 'border-purple-200 dark:border-purple-800'
        },
        {
            type: 'file',
            icon: Upload,
            label: 'File khác',
            color: 'text-gray-500',
            bgColor: 'bg-gray-50 dark:bg-gray-900/20',
            borderColor: 'border-gray-200 dark:border-gray-800'
        }
    ];

    return (
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 relative">
            {/* Hidden file inputs */}
            <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="*/*"
                onChange={onFileUpload}
                className="hidden"
            />
            <input
                ref={imageInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={onFileUpload}
                className="hidden"
            />
            <input
                ref={videoInputRef}
                type="file"
                multiple
                accept="video/*"
                onChange={onFileUpload}
                className="hidden"
            />

            {/* File Selection Popup */}
            {showFilePopup && (
                <div className="absolute bottom-20 left-4 z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-3">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Chọn loại file
                            </h3>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowFilePopup(false)}
                                className="h-5 w-5 p-0 text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>

                        <div className="flex gap-2">
                            {fileOptions.map((option) => {
                                const IconComponent = option.icon;
                                return (
                                    <button
                                        key={option.type}
                                        onClick={() => handleFileTypeClick(option.type)}
                                        className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${option.bgColor} ${option.borderColor} hover:border-opacity-80 min-w-[60px]`}
                                    >
                                        <div className={`p-2 rounded-full ${option.bgColor}`}>
                                            <IconComponent className={`h-4 w-4 ${option.color}`} />
                                        </div>
                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                            {option.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Arrow pointing to the button */}
                    <div className="absolute -bottom-2 left-6 w-4 h-4 bg-white dark:bg-slate-800 border-l border-b border-slate-200 dark:border-slate-700 transform rotate-45"></div>
                </div>
            )}

            {/* Reply Preview */}
            {replyToMessage && (
                <div className="mb-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border-l-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">
                                Trả lời {replyToMessage.author.name}
                            </div>
                            <div className="text-sm text-slate-600 dark:text-slate-400 truncate">
                                {replyToMessage.content}
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onCancelReply}
                            className="h-6 w-6 p-0 ml-2"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Message Input */}
            <div className="flex items-end gap-2">
                {/* File Upload Button */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleFileClick}
                    disabled={disabled}
                    className={`h-10 w-10 p-0 transition-all duration-200 ${showFilePopup
                        ? 'text-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    <Paperclip className="h-5 w-5" />
                </Button>

                {/* Message Input */}
                <div className="flex-1 relative">
                    <Textarea
                        ref={textareaRef}
                        value={message}
                        onChange={handleTextareaChange}
                        onKeyPress={handleKeyPress}
                        placeholder={placeholder}
                        disabled={disabled}
                        className="min-h-[40px] max-h-[120px] resize-none pr-12 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-blue-500/20"
                        rows={1}
                    />

                    {/* Emoji Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEmojiSelect?.('😊')}
                        disabled={disabled}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                    >
                        <Smile className="h-4 w-4" />
                    </Button>
                </div>

                {/* Voice Recording / Send Button */}
                {message.trim() ? (
                    <Button
                        onClick={handleSend}
                        disabled={disabled}
                        className="h-10 w-10 p-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                ) : (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleRecording}
                        disabled={disabled}
                        className={`h-10 w-10 p-0 rounded-full transition-colors ${isRecording
                            ? 'bg-red-500 text-white hover:bg-red-600'
                            : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                    >
                        <Mic className="h-5 w-5" />
                    </Button>
                )}
            </div>

            {/* Recording Indicator */}
            {isRecording && (
                <div className="mt-2 flex items-center gap-2 text-red-500">
                    <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-sm">Đang ghi âm...</span>
                </div>
            )}
        </div>
    );
}