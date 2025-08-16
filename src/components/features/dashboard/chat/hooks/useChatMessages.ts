import { useState, useEffect } from 'react';
import { Message, User, Group } from '@/types/chat';
import { conversationService } from '@/services/conversationService';
import { fileUploadService, AttachmentFile } from '@/services/fileUploadService';
import { useAuthStore } from '@/store/authStore';
import { useConversationStore } from '@/store/conversationStore';
import { toast } from 'sonner';

export function useChatMessages(
    selectedConversationId: string | null,
    groups: Group[],
    conversationInfo: any
) {
    const { accessToken, user } = useAuthStore();
    const { groupConversationMap, setGroupConversation, getGroupConversation } = useConversationStore();

    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);

    // Current user info
    const currentUser: User = {
        id: user?.id || 'current',
        name: 'Bạn',
        email: user?.email || 'you@example.com',
        isOnline: true
    };

    const currentUserId = user?.id || 'current';

    // Fetch messages when conversation info changes
    useEffect(() => {
        if (conversationInfo?.conversationId && accessToken) {
            console.log('🔄 Fetching messages for conversation:', conversationInfo.conversationId);
            fetchMessages();
        }
    }, [conversationInfo?.conversationId, accessToken]);

    const fetchMessages = async () => {
        if (!conversationInfo?.conversationId || !accessToken) return;

        setIsLoadingMessages(true);
        try {
            const messageHistoryResponse = await conversationService.getMessageHistory(
                conversationInfo.conversationId,
                accessToken
            );
            console.log('Message history response:', messageHistoryResponse);

            // Transform API messages to our Message format
            const transformedMessages: Message[] = messageHistoryResponse.data.messages.map(msg => {
                console.log('Processing message:', msg);

                // Map messageType to our type
                let messageType: 'text' | 'image' | 'video' | 'file' | 'poll' | 'videoCall' = 'text';
                if (msg.messageType === 2) messageType = 'image';
                else if (msg.messageType === 3) messageType = 'file';
                else if (msg.messageType === 4) messageType = 'video';
                else if (msg.messageType === 5 || msg.messageType === 6) messageType = 'poll'; // Poll message types

                // Check if this is a video call message (contains videoCallSessionId)
                if (msg.content && typeof msg.content === 'string' && msg.content.includes('videoCallSessionId')) {
                    try {
                        const videoCallData = JSON.parse(msg.content);
                        if (videoCallData.videoCallSessionId) {
                            messageType = 'videoCall';
                        }
                    } catch (e) {
                        // Not a valid JSON, treat as text
                    }
                }

                // Extract pollId from message content or metadata
                let pollId: number | undefined;
                if (messageType === 'poll') {
                    // Try to extract pollId from different possible sources
                    pollId = (msg as any).pollId ||
                        (msg as any).poll?.pollId ||
                        (msg.content && msg.content.includes('pollId') ?
                            parseInt(msg.content.match(/pollId["\s]*:["\s]*(\d+)/)?.[1] || '0') : undefined);


                }

                // Transform attachments if they exist
                const attachments = msg.attachments?.map(att => ({
                    id: att.fileId.toString(),
                    name: att.fileName,
                    url: att.storageUrl,
                    type: att.fileType.startsWith('image/') ? 'image' as const :
                        att.fileType.startsWith('video/') ? 'video' as const :
                            att.fileType.startsWith('audio/') ? 'audio' as const : 'file' as const,
                    size: att.fileSize
                })) || [];

                return {
                    id: msg.id,
                    content: msg.content,
                    sender: {
                        id: msg.sender.userId,
                        name: msg.sender.displayName,
                        email: '',
                        avatar: msg.sender.avatarUrl,
                        isOnline: false
                    },
                    timestamp: msg.sentAt,
                    isRead: true, // TODO: Get actual read status
                    type: messageType,
                    attachments: attachments,
                    pollId: pollId // Add pollId for poll messages
                };
            });

            console.log('Setting messages:', transformedMessages);
            console.log('Messages with attachments:', transformedMessages.filter(msg => msg.attachments && msg.attachments.length > 0));
            setMessages(transformedMessages);
        } catch (error) {
            console.error('Error fetching messages:', error);
            toast.error('Không thể tải tin nhắn');
        } finally {
            setIsLoadingMessages(false);
        }
    };

    const onSendMessage = async (content: string) => {
        if (!content.trim() || !accessToken) {
            return;
        }

        // Check if we have conversationId
        let conversationId = conversationInfo?.conversationId;

        if (!conversationId) {
            console.log('No conversationId in conversationInfo, trying to find it...');

            // Try to find conversationId from group mapping
            if (selectedConversationId?.startsWith('group-')) {
                const groupId = selectedConversationId.replace('group-', '');
                conversationId = getGroupConversation(groupId);
                console.log('Found conversationId from mapping:', conversationId);
            }
        }

        if (!conversationId) {
            console.error('No conversationId available');
            toast.error('Không thể gửi tin nhắn: thiếu conversationId');
            return;
        }

        try {
            // Optimistic update - add message immediately to UI
            const optimisticMessage: Message = {
                id: `temp-${Date.now()}`,
                content: content.trim(),
                sender: currentUser,
                timestamp: new Date().toISOString(),
                isRead: false,
                type: 'text'
            };

            setMessages(prev => [...prev, optimisticMessage]);

            // Send message to API
            const response = await conversationService.sendMessage(
                conversationId,
                { content: content.trim() },
                accessToken
            );

            console.log('Send message response:', response);

            // Replace optimistic message with real message from API
            setMessages(prev => prev.map(msg =>
                msg.id === optimisticMessage.id
                    ? {
                        id: response.data.id,
                        content: response.data.content,
                        sender: {
                            id: response.data.sender.userId,
                            name: response.data.sender.displayName,
                            email: '',
                            avatar: response.data.sender.avatarUrl,
                            isOnline: false
                        },
                        timestamp: response.data.sentAt,
                        isRead: true,
                        type: 'text'
                    }
                    : msg
            ));

            toast.success('Tin nhắn đã được gửi');
        } catch (error) {
            console.error('Error sending message:', error);

            // Remove optimistic message on error
            setMessages(prev => prev.filter(msg => msg.id !== `temp-${Date.now()}`));

            toast.error('Không thể gửi tin nhắn');
        }
    };

    const onSendFiles = async (files: AttachmentFile[]) => {
        console.log('onSendFiles called with files:', files);
        console.log('conversationInfo:', conversationInfo);
        console.log('accessToken:', accessToken ? 'exists' : 'missing');

        // Check if we have conversationId
        let conversationId = conversationInfo?.conversationId;

        if (!conversationId) {
            console.log('No conversationId in conversationInfo, trying to find it...');

            // Try to find conversationId from group mapping
            if (selectedConversationId?.startsWith('group-')) {
                const groupId = selectedConversationId.replace('group-', '');
                conversationId = getGroupConversation(groupId);
                console.log('Found conversationId from mapping:', conversationId);
            }
        }

        if (!conversationId) {
            console.error('No conversationId available');
            toast.error('Không thể gửi file: thiếu conversationId');
            return;
        }

        if (!accessToken) {
            console.error('No access token available');
            toast.error('Không thể gửi file: thiếu token xác thực');
            return;
        }

        try {
            console.log('Starting file upload with conversationId:', conversationId);

            // Upload files to API
            const response = await fileUploadService.uploadFiles(
                conversationId,
                files,
                accessToken
            );

            console.log('File upload response:', response);

            // Add uploaded messages to UI
            const uploadedMessages: Message[] = response.data.map(item => ({
                id: item.id,
                content: item.content,
                sender: {
                    id: item.sender.userId,
                    name: item.sender.displayName,
                    email: '',
                    avatar: item.sender.avatarUrl || '',
                    isOnline: false
                },
                timestamp: item.sentAt,
                isRead: true,
                type: item.messageType === 2 ? 'image' :
                    item.messageType === 3 ? 'file' :
                        item.messageType === 4 ? 'video' : 'text',
                attachments: item.attachments.map(att => ({
                    id: att.fileId.toString(),
                    name: att.fileName,
                    url: att.storageUrl,
                    type: att.fileType.startsWith('image/') ? 'image' as const :
                        att.fileType.startsWith('video/') ? 'video' as const :
                            att.fileType.startsWith('audio/') ? 'audio' as const : 'file' as const,
                    size: att.fileSize
                }))
            }));

            setMessages(prev => [...prev, ...uploadedMessages]);
            toast.success('Gửi file thành công');
        } catch (error) {
            console.error('Error uploading files:', error);
            toast.error('Không thể gửi file: ' + (error instanceof Error ? error.message : 'Lỗi không xác định'));
        }
    };

    const onPollCreated = (pollData: any) => {
        console.log('🗳️ Adding poll message to conversation:', pollData);

        // Add poll message to the conversation
        const pollMessage: Message = {
            id: pollData.pollMessage.id,
            content: pollData.pollMessage.content,
            sender: {
                id: pollData.pollMessage.sender.userId,
                name: pollData.pollMessage.sender.displayName,
                email: '',
                avatar: pollData.pollMessage.sender.avatarUrl,
                isOnline: false
            },
            timestamp: pollData.pollMessage.sentAt,
            isRead: true,
            type: 'poll',
            pollId: pollData.pollId
        };

        console.log('📝 Created poll message object:', pollMessage);
        setMessages(prev => [...prev, pollMessage]);
    };

    return {
        messages,
        isLoadingMessages,
        currentUser,
        currentUserId,
        onSendMessage,
        onSendFiles,
        onPollCreated,
        fetchMessages
    };
}
