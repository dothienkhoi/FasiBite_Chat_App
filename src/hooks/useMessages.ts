// src/hooks/useMessages.ts

import { useState, useCallback, useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/authStore';
import { messageService, Message, MessageListResponse } from '@/services/messageService';
import { toast } from 'sonner';

export interface UseMessagesReturn {
    messages: Message[];
    isLoading: boolean;
    isLoadingMore: boolean;
    error: string | null;
    hasMore: boolean;
    nextCursor: string | null;
    fetchMessages: (conversationId: number) => Promise<void>;
    loadMoreMessages: () => Promise<void>;
    refreshMessages: () => Promise<void>;
    addMessage: (message: Message) => void;
    updateMessage: (messageId: string, updates: Partial<Message>) => void;
    removeMessage: (messageId: string) => void;
}

export function useMessages(): UseMessagesReturn {
    const { accessToken, isAuthenticated } = useAuthStore();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);

    const handleApiError = useCallback((error: any, action: string) => {
        console.error(`Error ${action}:`, error);
        const errorMessage = error instanceof Error ? error.message : `Lỗi ${action}`;
        setError(errorMessage);
        toast.error(errorMessage);
    }, []);

    const fetchMessages = useCallback(async (conversationId: number) => {
        console.log('useMessages: fetchMessages called', { conversationId, isAuthenticated, hasToken: !!accessToken });

        if (!isAuthenticated || !accessToken) {
            console.log('useMessages: Not authenticated or no token');
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem tin nhắn.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setCurrentConversationId(conversationId);

        try {
            console.log('useMessages: Fetching initial messages from API...');
            const result = await messageService.getInitialMessages(accessToken, conversationId, 50);
            console.log('useMessages: Messages fetched successfully:', result);

            if (result.success && result.data) {
                setMessages(result.data.messages);
                setHasMore(result.data.hasMore);
                setNextCursor(result.data.nextCursor);
            } else {
                throw new Error(result.message || 'Failed to fetch messages');
            }
        } catch (error: any) {
            console.error('useMessages: Error fetching messages:', error);
            handleApiError(error, 'lấy lịch sử tin nhắn');
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const loadMoreMessages = useCallback(async () => {
        if (!isAuthenticated || !accessToken || !currentConversationId || !nextCursor || isLoadingMore) {
            return;
        }

        setIsLoadingMore(true);

        try {
            console.log('useMessages: Loading more messages...');
            const result = await messageService.getOlderMessages(accessToken, currentConversationId, nextCursor, 50);
            console.log('useMessages: More messages loaded successfully:', result);

            if (result.success && result.data) {
                setMessages(prev => [...result.data.messages, ...prev]); // Prepend older messages
                setHasMore(result.data.hasMore);
                setNextCursor(result.data.nextCursor);
            } else {
                throw new Error(result.message || 'Failed to load more messages');
            }
        } catch (error: any) {
            console.error('useMessages: Error loading more messages:', error);
            handleApiError(error, 'tải thêm tin nhắn');
        } finally {
            setIsLoadingMore(false);
        }
    }, [isAuthenticated, accessToken, currentConversationId, nextCursor, isLoadingMore, handleApiError]);

    const refreshMessages = useCallback(async () => {
        if (currentConversationId) {
            await fetchMessages(currentConversationId);
        }
    }, [fetchMessages, currentConversationId]);

    const addMessage = useCallback((message: Message) => {
        setMessages(prev => [...prev, message]);
    }, []);

    const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
        setMessages(prev => prev.map(msg =>
            msg.id === messageId ? { ...msg, ...updates } : msg
        ));
    }, []);

    const removeMessage = useCallback((messageId: string) => {
        setMessages(prev => prev.filter(msg => msg.id !== messageId));
    }, []);

    return {
        messages,
        isLoading,
        isLoadingMore,
        error,
        hasMore,
        nextCursor,
        fetchMessages,
        loadMoreMessages,
        refreshMessages,
        addMessage,
        updateMessage,
        removeMessage,
    };
}





