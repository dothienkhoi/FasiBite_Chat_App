const API_BASE_URL = 'https://localhost:7007/api/v1';

export interface ConversationResponse {
    success: boolean;
    message: string;
    data: ConversationItem[];
    errors: any[] | null;
    statusCode: number;
}

export interface ConversationItem {
    conversationId: number;
    conversationType: number; // 1: direct, 2: group
    displayName: string;
    avatarUrl: string;
    lastMessagePreview: string;
    lastMessageType: number;
    lastMessageTimestamp: string;
    unreadCount: number;
}

export interface MessageHistoryResponse {
    success: boolean;
    message: string;
    data: {
        messages: MessageItem[];
        hasMore: boolean;
        nextCursor: string;
    };
    errors: any[] | null;
    statusCode: number;
}

export interface SendMessageRequest {
    content: string;
    parentMessageId?: string;
}

export interface SendMessageResponse {
    success: boolean;
    message: string;
    data: MessageItem;
    errors: any[] | null;
    statusCode: number;
}

export interface CreateConversationRequest {
    conversationType: number; // 1: direct, 2: group
    groupId?: string;
    participantIds?: string[];
}

export interface CreateConversationResponse {
    success: boolean;
    message: string;
    data: {
        conversationId: number;
        conversationType: number;
        displayName: string;
        avatarUrl: string;
    };
    errors: any[] | null;
    statusCode: number;
}

export interface MessageItem {
    id: string;
    conversationId: number;
    sender: {
        userId: string;
        displayName: string;
        avatarUrl: string;
    };
    content: string;
    messageType: number;
    sentAt: string;
    isDeleted: boolean;
    attachments: Attachment[];
    reactions: Reaction[];
    parentMessageId?: string;
    parentMessage?: {
        senderName: string;
        contentSnippet: string;
    };
}

export interface Attachment {
    fileId: number;
    fileName: string;
    storageUrl: string;
    fileType: string;
    fileSize: number;
}

export interface Reaction {
    userId: string;
    reactionCode: string;
    reactedAt: string;
}

class ConversationService {
    private getAuthHeaders(accessToken: string) {
        const tokenValue = accessToken.startsWith('Bearer ') ? accessToken : `Bearer ${accessToken}`;

        return {
            'Content-Type': 'application/json',
            'Authorization': tokenValue,
            'Accept': 'application/json',
        };
    }

    private async handleResponse<T>(response: Response): Promise<T> {
        if (!response.ok) {
            let errorMessage = `HTTP error! status: ${response.status}`;

            try {
                const responseText = await response.text();
                console.log('Error response text:', responseText);

                if (responseText) {
                    try {
                        const errorData = JSON.parse(responseText);
                        errorMessage = errorData.message || errorData.title || errorData.detail || errorMessage;
                    } catch (jsonError) {
                        errorMessage = responseText.length > 100 ?
                            `${responseText.substring(0, 100)}...` :
                            responseText;
                    }
                }
            } catch (e) {
                console.log('Error reading error response:', e);
            }

            throw new Error(errorMessage);
        }

        const responseText = await response.text();
        console.log('Success response text:', responseText);

        if (responseText) {
            return JSON.parse(responseText);
        } else {
            return { success: true, message: 'Operation completed successfully' } as T;
        }
    }

    async getConversations(accessToken: string, filter?: 'direct' | 'group'): Promise<ConversationResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const url = new URL(`${API_BASE_URL}/conversations/me`);
        if (filter) {
            url.searchParams.append('filter', filter);
        }

        console.log('Fetching conversations from:', url.toString());

        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Conversations response status:', response.status);
        return this.handleResponse<ConversationResponse>(response);
    }

    async getMessageHistory(
        conversationId: number,
        accessToken: string,
        beforeMessageId?: string,
        limit: number = 50
    ): Promise<MessageHistoryResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const url = new URL(`${API_BASE_URL}/conversations/${conversationId}/messages`);
        if (beforeMessageId) {
            url.searchParams.append('beforeMessageId', beforeMessageId);
        }
        if (limit) {
            url.searchParams.append('limit', limit.toString());
        }

        console.log('Fetching message history from:', url.toString());

        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Message history response status:', response.status);
        return this.handleResponse<MessageHistoryResponse>(response);
    }

    async sendMessage(
        conversationId: number,
        messageData: SendMessageRequest,
        accessToken: string
    ): Promise<SendMessageResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const url = `${API_BASE_URL}/conversations/${conversationId}/messages`;

        console.log('Sending message to:', url);
        console.log('Message data:', messageData);

        const response = await fetch(url, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
            body: JSON.stringify(messageData),
        });

        console.log('Send message response status:', response.status);
        return this.handleResponse<SendMessageResponse>(response);
    }

    async createConversation(
        conversationData: CreateConversationRequest,
        accessToken: string
    ): Promise<CreateConversationResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const url = `${API_BASE_URL}/conversations`;

        console.log('Creating conversation at:', url);
        console.log('Conversation data:', conversationData);

        const response = await fetch(url, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
            body: JSON.stringify(conversationData),
        });

        console.log('Create conversation response status:', response.status);
        return this.handleResponse<CreateConversationResponse>(response);
    }
}

export const conversationService = new ConversationService();
