"use client";

import { useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    MoreVertical,
    Reply,
    Edit,
    Trash2,
    Pin,
    Smile,
    Image as ImageIcon,
    FileText,
    Video,
    Music
} from "lucide-react";
import { GroupMessage, GroupMember } from "../types/group.types";
import { format } from "date-fns";

export interface MessageListProps {
    messages: GroupMessage[];
    currentUserId: string;
    onPinMessage?: (message: GroupMessage) => void;
    onEditMessage?: (message: GroupMessage) => void;
    onReplyToMessage?: (message: GroupMessage) => void;
}

export function MessageList({
    messages,
    currentUserId,
    onPinMessage,
    onEditMessage,
    onReplyToMessage
}: MessageListProps) {
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto scroll to bottom when new messages arrive
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const formatTime = (timestamp: Date) => {
        return format(timestamp, 'HH:mm');
    };

    const isMyMessage = (message: GroupMessage) => {
        return message.author.id === currentUserId;
    };

    const getFileIcon = (fileName: string) => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
            return <ImageIcon className="h-4 w-4" />;
        } else if (['mp4', 'avi', 'mov', 'wmv'].includes(extension || '')) {
            return <Video className="h-4 w-4" />;
        } else if (['mp3', 'wav', 'flac'].includes(extension || '')) {
            return <Music className="h-4 w-4" />;
        } else {
            return <FileText className="h-4 w-4" />;
        }
    };

    return (
        <>
            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
            <div
                className="h-full overflow-y-auto hide-scrollbar bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900"
            >
                <div className="p-6 space-y-6 max-w-4xl mx-auto">
                    {messages.map((message, index) => {
                        const showAvatar = index === 0 || messages[index - 1].author.id !== message.author.id;
                        const isMyMsg = isMyMessage(message);

                        return (
                            <div
                                key={message.id}
                                className={`group flex gap-4 hover:bg-white/50 dark:hover:bg-slate-800/30 p-3 rounded-2xl transition-all duration-300 ${isMyMsg ? 'flex-row-reverse' : ''
                                    }`}
                            >
                                {/* Avatar */}
                                <div className="flex-shrink-0">
                                    {showAvatar ? (
                                        <Avatar className={`h-10 w-10 border-2 ${isMyMsg
                                            ? 'border-blue-500 shadow-lg'
                                            : 'border-slate-200 dark:border-slate-600 shadow-md'
                                            }`}>
                                            <AvatarImage src={message.author.avatar} />
                                            <AvatarFallback className={`font-semibold ${isMyMsg
                                                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white'
                                                : 'bg-gradient-to-br from-slate-500 to-slate-600 text-white'
                                                }`}>
                                                {message.author.fullName?.charAt(0).toUpperCase() || message.author.name.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    ) : (
                                        <div className="w-10 h-10" />
                                    )}
                                </div>

                                {/* Message Content */}
                                <div className={`flex-1 min-w-0 max-w-[70%] ${isMyMsg ? 'text-right' : ''}`}>
                                    {/* Message Header */}
                                    {showAvatar && (
                                        <div className={`flex items-center gap-3 mb-2 ${isMyMsg ? 'justify-end' : ''}`}>
                                            <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                                                {message.author.fullName || message.author.name}
                                            </span>
                                            {message.author.role === 'admin' && (
                                                <Badge className="text-xs bg-gradient-to-r from-red-500 to-red-600 text-white border-0">
                                                    Admin
                                                </Badge>
                                            )}
                                            {message.author.role === 'moderator' && (
                                                <Badge className="text-xs bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
                                                    Mod
                                                </Badge>
                                            )}
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                {formatTime(message.timestamp)}
                                            </span>
                                        </div>
                                    )}

                                    {/* Reply To */}
                                    {message.replyTo && (
                                        <div className={`mb-3 p-3 border-l-4 bg-white/80 dark:bg-slate-800/80 rounded-xl backdrop-blur-sm ${isMyMsg
                                            ? 'mr-4 border-blue-400'
                                            : 'ml-4 border-slate-300 dark:border-slate-600'
                                            }`}>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
                                                Trả lời {message.replyTo.author.name}
                                            </div>
                                            <div className="text-slate-700 dark:text-slate-300 truncate text-sm">
                                                {message.replyTo.content}
                                            </div>
                                        </div>
                                    )}

                                    {/* Message Body */}
                                    <div className={`relative group ${isMyMsg
                                        ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white ml-12 rounded-2xl rounded-tr-md shadow-lg'
                                        : 'bg-white dark:bg-slate-800 mr-12 rounded-2xl rounded-tl-md border border-slate-200 dark:border-slate-700 shadow-md'
                                        } p-4 transition-all duration-300 hover:shadow-xl`}>

                                        {/* File Attachment */}
                                        {message.attachments && message.attachments.length > 0 && (
                                            <div className="mb-3 p-3 bg-white/10 dark:bg-slate-700/50 rounded-xl border border-white/20 dark:border-slate-600/50">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-white/20 dark:bg-slate-600/50 rounded-lg">
                                                        {getFileIcon(message.attachments[0].name)}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium truncate">
                                                            {message.attachments[0].name}
                                                        </p>
                                                        <p className="text-xs opacity-80">
                                                            {(message.attachments[0].size / 1024 / 1024).toFixed(2)} MB
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                                            {message.content}
                                        </p>

                                        {/* Message Status */}
                                        <div className={`flex items-center gap-2 mt-2 ${isMyMsg ? 'justify-end text-blue-100' : 'justify-start text-slate-500'
                                            }`}>
                                            {message.isEdited && (
                                                <span className="text-xs opacity-80">(đã chỉnh sửa)</span>
                                            )}
                                            {message.isPinned && (
                                                <Pin className="h-3 w-3 text-yellow-400" />
                                            )}
                                            {!showAvatar && (
                                                <span className="text-xs">
                                                    {formatTime(message.timestamp)}
                                                </span>
                                            )}
                                        </div>

                                        {/* Message Actions */}
                                        <div className={`absolute top-2 opacity-0 group-hover:opacity-100 transition-all duration-300 ${isMyMsg ? '-left-16' : '-right-16'
                                            }`}>
                                            <div className="flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 backdrop-blur-sm">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
                                                    onClick={() => onReplyToMessage?.(message)}
                                                >
                                                    <Reply className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
                                                >
                                                    <Smile className="h-4 w-4" />
                                                </Button>
                                                {isMyMsg && (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
                                                            onClick={() => onEditMessage?.(message)}
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
                                                    onClick={() => onPinMessage?.(message)}
                                                >
                                                    <Pin className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl"
                                                >
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Reactions */}
                                    {message.reactions && message.reactions.length > 0 && (
                                        <div className={`flex gap-2 mt-2 ${isMyMsg ? 'justify-end mr-12' : 'ml-12'}`}>
                                            {message.reactions.map((reaction, idx) => (
                                                <Button
                                                    key={idx}
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-xs px-3 rounded-full border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                                                >
                                                    {reaction.emoji} {reaction.count}
                                                </Button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {/* Invisible div for auto scroll */}
                    <div ref={messagesEndRef} />
                </div>
            </div>
        </>
    );
}