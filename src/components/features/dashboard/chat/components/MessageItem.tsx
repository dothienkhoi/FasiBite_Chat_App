"use client";

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Message } from '@/types/chat';
import { Check, CheckCheck, Play, FileText, Image as ImageIcon, Video as VideoIcon, BarChart3 } from 'lucide-react';
import { PollMessage } from './PollMessage';
import { VideoCallMessage } from './VideoCallMessage';
import { useAuthStore } from '@/store/authStore';

interface MessageItemProps {
    message: Message;
    isOwnMessage: boolean;
    conversationId?: number | null;
    conversationName?: string;
}

export function MessageItem({ message, isOwnMessage, conversationId, conversationName }: MessageItemProps) {
    const { accessToken, user } = useAuthStore();
    const currentUserId = user?.id || 'current';

    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderMessageContent = () => {
        switch (message.type) {
            case 'text':
                return (
                    <div className="max-w-xs lg:max-w-md">
                        <p className="text-sm leading-relaxed break-words">
                            {message.content}
                        </p>
                    </div>
                );
            case 'image':
                return (
                    <div className="max-w-xs">
                        <div className="relative group">
                            <img
                                src={message.attachments?.[0]?.url}
                                alt="Image"
                                className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                                onClick={() => window.open(message.attachments?.[0]?.url, '_blank')}
                            />
                            <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                <ImageIcon className="h-3 w-3" />
                                Ảnh
                            </div>
                        </div>
                    </div>
                );
            case 'video':
                return (
                    <div className="max-w-xs">
                        <div className="relative group">
                            <video
                                src={message.attachments?.[0]?.url}
                                className="rounded-lg max-w-full h-auto cursor-pointer"
                                controls
                                preload="metadata"
                            />
                            <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                                <VideoIcon className="h-3 w-3" />
                                Video
                            </div>
                        </div>
                    </div>
                );
            case 'file':
                return (
                    <div className="max-w-xs">
                        <div className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                <FileText className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate text-gray-900 dark:text-gray-100">
                                    {message.attachments?.[0]?.name || 'File'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {message.attachments?.[0]?.size ?
                                        `${Math.round(message.attachments[0].size / 1024)} KB` :
                                        'Unknown size'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                );
            case 'poll':
                console.log('🗳️ Rendering poll message:', {
                    messageId: message.id,
                    pollId: message.pollId,
                    conversationId: conversationId,
                    content: message.content,
                    type: message.type
                });

                return (
                    <div className="max-w-md">
                        {message.pollId && conversationId ? (
                            <PollMessage
                                pollId={message.pollId}
                                conversationId={conversationId}
                                accessToken={accessToken}
                                isCreator={message.sender.id === currentUserId}
                            />
                        ) : (
                            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1.5 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                        <BarChart3 className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <span className="font-semibold text-purple-900 dark:text-purple-100">
                                        Cuộc bình chọn
                                    </span>
                                </div>
                                <p className="text-sm text-purple-800 dark:text-purple-200">
                                    {message.content || 'Nội dung bình chọn không khả dụng'}
                                </p>
                                <p className="text-xs text-purple-600 dark:text-purple-300 mt-2">
                                    PollId: {message.pollId || 'Không có'} | ConversationId: {conversationId || 'Không có'}
                                </p>
                            </div>
                        )}
                    </div>
                );
            case 'videoCall':
                console.log('📞 Rendering video call message:', {
                    messageId: message.id,
                    content: message.content,
                    type: message.type
                });

                // Parse video call data
                let videoCallData: any = null;
                try {
                    videoCallData = JSON.parse(message.content);
                } catch (e) {
                    console.error('Failed to parse video call data:', e);
                }

                return (
                    <div className="max-w-md">
                        {videoCallData?.videoCallSessionId ? (
                            <VideoCallMessage
                                content={message.content}
                                sessionId={videoCallData.videoCallSessionId}
                                conversationName={conversationName || 'Cuộc hội thoại'}
                                isInitiator={message.sender.id === currentUserId}
                            />
                        ) : (
                            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Tin nhắn video call không hợp lệ
                                </p>
                            </div>
                        )}
                    </div>
                );
            default:
                return (
                    <div className="max-w-xs">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Loại tin nhắn không được hỗ trợ
                        </p>
                    </div>
                );
        }
    };

    const renderMessageStatus = () => {
        if (!isOwnMessage) return null;

        return (
            <div className="flex items-center space-x-1 mt-1">
                <span className="text-xs text-gray-400">
                    {formatTime(message.timestamp)}
                </span>
                {message.isRead ? (
                    <CheckCheck className="h-3 w-3 text-blue-500" />
                ) : (
                    <Check className="h-3 w-3 text-gray-400" />
                )}
            </div>
        );
    };

    if (isOwnMessage) {
        return (
            <div className="flex justify-end">
                <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
                    <div className="flex flex-col items-end">
                        <div className="bg-blue-500 text-white rounded-2xl rounded-br-md px-4 py-2">
                            {renderMessageContent()}
                        </div>
                        {renderMessageStatus()}
                    </div>
                    <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarImage src={message.sender.avatar} />
                        <AvatarFallback className="text-xs">
                            {message.sender.name.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>
        );
    }

    return (
        <div className="flex justify-start">
            <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
                <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={message.sender.avatar} />
                    <AvatarFallback className="text-xs">
                        {message.sender.name.charAt(0)}
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                            {message.sender.name}
                        </span>
                        <span className="text-xs text-gray-400">
                            {formatTime(message.timestamp)}
                        </span>
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-2xl rounded-bl-md px-4 py-2">
                        {renderMessageContent()}
                    </div>
                </div>
            </div>
        </div>
    );
}
