// src/services/messageService.ts

const API_BASE_URL = 'https://localhost:7007';

export interface MessageSender {
    userId: string;
    displayName: string;
    avatarUrl: string;
}

export interface MessageAttachment {
    fileId: number;
    fileName: string;
    storageUrl: string;
    fileType: string;
    fileSize: number;
}

export interface MessageReaction {
    userId: string;
    reactionCode: string;
    reactedAt: string;
}

export interface ParentMessage {
    senderName: string;
    contentSnippet: string;
}

export interface Message {
    id: string;
    conversationId: number;
    sender: MessageSender;
    content: string;
    messageType: number;
    sentAt: string;
    isDeleted: boolean;
    attachments: MessageAttachment[];
    reactions: MessageReaction[];
    parentMessageId: string | null;
    parentMessage: ParentMessage | null;
}

export interface MessageListResponse {
    success: boolean;
    message: string;
    data: {
        messages: Message[];
        hasMore: boolean;
        nextCursor: string | null;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode?: number;
}

export interface GetMessagesParams {
    conversationId: number;
    beforeMessageId?: string;
    limit?: number;
}

class MessageService {
    private getAuthHeaders(accessToken: string): HeadersInit {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
        };
    }

    private async handleResponse<T>(response: Response): Promise<T> {
        if (!response.ok) {
            const errorText = await response.text();
            console.error('MessageService: API Error:', {
                status: response.status,
                statusText: response.statusText,
                url: response.url,
                error: errorText
            });
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return response.json();
        } else {
            throw new Error('Response is not JSON');
        }
    }

    async getMessages(
        accessToken: string,
        params: GetMessagesParams
    ): Promise<MessageListResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const { conversationId, beforeMessageId, limit = 50 } = params;
        const urlParams = new URLSearchParams();

        if (beforeMessageId) {
            urlParams.append('beforeMessageId', beforeMessageId);
        }
        if (limit) {
            urlParams.append('limit', limit.toString());
        }

        const url = `${API_BASE_URL}/api/v1/conversations/${conversationId}/messages?${urlParams.toString()}`;
        console.log('MessageService: Fetching messages from:', url);

        const response = await fetch(url, {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('MessageService: Response status:', response.status);
        console.log('MessageService: Response headers:', Object.fromEntries(response.headers.entries()));

        return this.handleResponse<MessageListResponse>(response);
    }

    async getInitialMessages(
        accessToken: string,
        conversationId: number,
        limit: number = 50
    ): Promise<MessageListResponse> {
        return this.getMessages(accessToken, { conversationId, limit });
    }

    async getOlderMessages(
        accessToken: string,
        conversationId: number,
        beforeMessageId: string,
        limit: number = 50
    ): Promise<MessageListResponse> {
        return this.getMessages(accessToken, { conversationId, beforeMessageId, limit });
    }
}

export const messageService = new MessageService();





