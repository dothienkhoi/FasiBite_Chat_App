// Chat Types
export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    isOnline?: boolean;
    lastSeen?: string;
}

export interface Group {
    id: string;
    name: string;
    avatar?: string;
    memberCount: number;
    isCreated: boolean;
    isJoined: boolean;
    lastMessage?: Message;
}

export interface Message {
    id: string;
    content: string;
    sender: User;
    timestamp: string;
    isRead: boolean;
    type: 'text' | 'image' | 'file' | 'video' | 'audio' | 'poll' | 'videoCall';
    attachments?: Attachment[];
    pollId?: number; // For poll messages
}

export interface Attachment {
    id: string;
    name: string;
    url: string;
    type: 'image' | 'file' | 'video' | 'audio';
    size?: number;
}

export interface Conversation {
    id: string;
    type: 'direct' | 'group';
    participants: User[];
    lastMessage?: Message;
    unreadCount: number;
    isActive: boolean;
}

export interface ChatState {
    selectedConversation: Conversation | null;
    conversations: Conversation[];
    messages: Message[];
    isLoading: boolean;
    error: string | null;
}

export type ChatView = 'conversations' | 'direct' | 'group';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';
