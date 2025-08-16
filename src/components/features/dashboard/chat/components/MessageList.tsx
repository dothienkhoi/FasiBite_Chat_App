"use client";

import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Message, User } from '@/types/chat';
import { MessageItem } from './MessageItem';

interface MessageListProps {
    messages: Message[];
    currentUser: User;
    currentUserId: string;
    conversationId?: number | null;
    conversationName?: string;
}

export function MessageList({ messages, currentUser, currentUserId, conversationId, conversationName }: MessageListProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const groupMessagesByDate = (messages: Message[]) => {
        const groups: { [key: string]: Message[] } = {};

        messages.forEach(message => {
            const date = new Date(message.timestamp).toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(message);
        });

        return groups;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Hôm nay';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Hôm qua';
        } else {
            return date.toLocaleDateString('vi-VN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
    };

    const messageGroups = groupMessagesByDate(messages);

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        Chưa có tin nhắn nào
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Bắt đầu cuộc trò chuyện bằng cách gửi tin nhắn đầu tiên
                    </p>
                </div>
            </div>
        );
    }

    return (
        <ScrollArea className="flex-1 h-full" ref={scrollRef}>
            <div className="p-4 space-y-6">
                {Object.entries(messageGroups).map(([date, dateMessages]) => (
                    <div key={date} className="space-y-4">
                        {/* Date separator */}
                        <div className="flex items-center justify-center">
                            <div className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                    {formatDate(dateMessages[0].timestamp)}
                                </span>
                            </div>
                        </div>

                        {/* Messages for this date */}
                        <div className="space-y-2">
                            {dateMessages.map((message) => (
                                <MessageItem
                                    key={message.id}
                                    message={message}
                                    isOwnMessage={message.sender.id === currentUserId}
                                    conversationId={conversationId}
                                    conversationName={conversationName}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}
