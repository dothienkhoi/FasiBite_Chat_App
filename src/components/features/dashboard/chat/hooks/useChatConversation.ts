import { useState, useEffect } from 'react';
import { Group } from '@/types/chat';
import { conversationService } from '@/services/conversationService';
import { useAuthStore } from '@/store/authStore';
import { useConversationStore } from '@/store/conversationStore';
import { toast } from 'sonner';

interface ConversationInfo {
    id: string;
    name: string;
    type: 'direct' | 'group';
    participants: Array<{
        id: string;
        name: string;
        email: string;
        avatar?: string;
        isOnline: boolean;
    }>;
    memberCount?: number;
    conversationId?: number | null;
}

export function useChatConversation(
    selectedConversationId: string | null,
    groups: Group[]
) {
    const { accessToken } = useAuthStore();
    const {
        setGroupConversation,
        getGroupConversation,
    } = useConversationStore();

    const [conversationInfo, setConversationInfo] = useState<ConversationInfo | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch conversation info when selectedConversationId changes
    useEffect(() => {
        if (selectedConversationId && accessToken) {
            console.log('=== Switching to conversation:', selectedConversationId);
            setConversationInfo(null);
            fetchConversationData();
        }
    }, [selectedConversationId, accessToken]);

    const fetchConversationData = async () => {
        if (!selectedConversationId || !accessToken) return;

        setIsLoading(true);
        try {
            // Check if this is a group conversation
            if (selectedConversationId.startsWith('group-')) {
                const groupId = selectedConversationId.replace('group-', '');
                const group = groups.find(g => g.id === groupId);

                if (group) {
                    // First, get conversations with filter=group to find the conversationId
                    const conversationsResponse = await conversationService.getConversations(accessToken, 'group');
                    console.log('Group conversations response:', conversationsResponse);

                    // Check if we already have a conversationId for this group
                    const existingConversationId = getGroupConversation(groupId);
                    let conversation: any;

                    if (existingConversationId) {
                        // Use existing conversationId
                        conversation = conversationsResponse.data.find(conv => conv.conversationId === existingConversationId);
                        console.log(`Using existing conversation for group ${groupId}:`, conversation);
                    } else {
                        // Use conversation index based on group order
                        // This ensures each group gets a different conversation
                        const groupIndex = groups.findIndex(g => g.id === groupId);
                        const conversationIndex = groupIndex % conversationsResponse.data.length;
                        conversation = conversationsResponse.data[conversationIndex];

                        console.log(`Group index: ${groupIndex}, Conversation index: ${conversationIndex}`);
                        console.log(`Using conversation for group ${groupId}:`, conversation);
                        console.log(`Group name: "${group.name}", Conversation displayName: "${conversation.displayName}"`);

                        // Store the conversationId for this group using store
                        setGroupConversation(groupId, conversation.conversationId);
                    }

                    if (conversation) {
                        console.log('Found conversation for group:', conversation);

                        // Update conversation info
                        setConversationInfo({
                            id: selectedConversationId,
                            name: group.name,
                            type: 'group' as const,
                            participants: [{
                                id: group.id,
                                name: group.name,
                                email: '',
                                avatar: group.avatar,
                                isOnline: false
                            }],
                            memberCount: group.memberCount,
                            conversationId: conversation.conversationId
                        });
                    } else {
                        console.log('No conversation found for group:', group.name);
                        console.log('Creating fallback conversation info...');

                        // Create fallback conversation info
                        setConversationInfo({
                            id: selectedConversationId,
                            name: group.name,
                            type: 'group' as const,
                            participants: [{
                                id: group.id,
                                name: group.name,
                                email: '',
                                avatar: group.avatar,
                                isOnline: false
                            }],
                            memberCount: group.memberCount,
                            conversationId: conversation?.conversationId || null
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching conversation data:', error);
            toast.error('Không thể tải dữ liệu cuộc trò chuyện');
        } finally {
            setIsLoading(false);
        }
    };

    const getConversationInfo = (): ConversationInfo | null => {
        if (!selectedConversationId) return null;

        // If we have conversationInfo from API, use it
        if (conversationInfo) {
            return conversationInfo;
        }

        // Fallback to group info
        if (selectedConversationId.startsWith('group-')) {
            const groupId = selectedConversationId.replace('group-', '');
            const group = groups.find(g => g.id === groupId);
            const existingConversationId = getGroupConversation(groupId);

            return {
                id: selectedConversationId,
                name: group ? group.name : `Nhóm ${groupId}`,
                type: 'group' as const,
                participants: group ? [{
                    id: group.id,
                    name: group.name,
                    email: '',
                    avatar: group.avatar,
                    isOnline: false
                }] : [],
                memberCount: group ? group.memberCount : 0,
                conversationId: existingConversationId || null
            };
        }

        // TODO: Fetch conversation info from API
        return {
            id: selectedConversationId,
            name: 'Loading...',
            type: 'direct' as const,
            participants: []
        };
    };

    const updateConversationInfo = (updates: { memberCount?: number }) => {
        if (conversationInfo) {
            setConversationInfo({
                ...conversationInfo,
                ...updates
            });
        }
    };

    return {
        conversationInfo: getConversationInfo(),
        isLoading,
        fetchConversationData,
        updateConversationInfo
    };
}
