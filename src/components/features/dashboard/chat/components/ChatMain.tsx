"use client";

import { ChatView, Group } from '@/types/chat';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ChatEmptyState } from './ChatEmptyState';
import { ChatLoadingState } from './ChatLoadingState';
import { useChatConversation } from '../hooks/useChatConversation';
import { useChatMessages } from '../hooks/useChatMessages';
import { toast } from 'sonner';

interface ChatMainProps {
    currentView: ChatView;
    selectedConversationId: string | null;
    onBackToConversations?: () => void;
    groups?: Group[];
    onConversationUpdate?: (conversationId: string, updates: { memberCount?: number }) => void;
}

export function ChatMain({ currentView, selectedConversationId, onBackToConversations, groups = [], onConversationUpdate }: ChatMainProps) {
    console.log('ChatMain groups prop:', groups);

    // Use custom hooks for conversation and messages management
    const { conversationInfo, isLoading: isLoadingConversation, updateConversationInfo } = useChatConversation(selectedConversationId, groups);
    const {
        messages,
        isLoadingMessages,
        currentUser,
        currentUserId,
        onSendMessage,
        onSendFiles,
        onPollCreated
    } = useChatMessages(selectedConversationId, groups, conversationInfo);


    // Check if we have a conversation selected
    if (!selectedConversationId || !conversationInfo) {
        return <ChatEmptyState />;
    }


    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-800 overflow-hidden">
            {/* Header */}
            <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700">
                <ChatHeader
                    conversation={conversationInfo}
                    onBackToConversations={onBackToConversations}
                    onConversationUpdate={(conversationId, updates) => {
                        updateConversationInfo(updates);
                        onConversationUpdate?.(conversationId, updates);
                    }}
                />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-hidden">
                {isLoadingMessages ? (
                    <ChatLoadingState />
                ) : (
                    <MessageList
                        messages={messages}
                        currentUser={currentUser}
                        currentUserId={currentUserId}
                        conversationId={conversationInfo?.conversationId}
                        conversationName={conversationInfo?.name}
                    />
                )}
            </div>

            {/* Input */}
            <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700">
                <MessageInput
                    conversationId={selectedConversationId || ''}
                    conversationIdNumber={conversationInfo?.conversationId || undefined}
                    onSendMessage={onSendMessage}
                    onSendFiles={onSendFiles}
                    onPollCreated={(pollData) => {
                        console.log('🗳️ Poll created in ChatMain:', pollData);
                        onPollCreated(pollData);
                    }}
                    groupId={selectedConversationId?.startsWith('group-') ? selectedConversationId.replace('group-', '') : undefined}
                />
            </div>
        </div>
    );
}
