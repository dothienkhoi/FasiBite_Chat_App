// Core Group Types
export interface Group {
    id: string;
    name: string;
    description: string;
    avatarUrl?: string;
    coverUrl?: string;
    type: 'public' | 'private';
    memberCount: number;
    maxMembers?: number;
    createdAt: Date;
    updatedAt: Date;
    createdBy: GroupMember;
    isJoined: boolean;
    isAdmin: boolean;
    isModerator: boolean;
    settings: GroupSettings;
    lastActivity?: Date;
    tags?: string[];
    category?: string;
}

export interface GroupMember {
    id: string;
    name: string;
    fullName?: string;
    avatar?: string;
    role: 'admin' | 'moderator' | 'member';
    isOnline: boolean;
    joinedAt: Date;
    lastSeen?: Date;
    status?: 'active' | 'muted' | 'banned';
}

export interface GroupSettings {
    id: string;
    allowInvite: boolean;
    adminOnlyMessages: boolean;
    slowMode: boolean;
    slowModeInterval?: number;
    allowFileSharing: boolean;
    allowVoiceMessages: boolean;
    allowPolls: boolean;
    autoDeleteMessages: boolean;
    autoDeleteInterval?: number;
    pinnedMessages: GroupMessage[];
    admins: GroupMember[];
    moderators: GroupMember[];
    members: GroupMember[];
}

// Message Types
export interface GroupMessage {
    id: string;
    content: string;
    author: GroupMember;
    timestamp: Date;
    type: 'text' | 'image' | 'file' | 'voice' | 'poll';
    reactions?: Reaction[];
    replyTo?: GroupMessage;
    isEdited?: boolean;
    isPinned?: boolean;
    isDeleted?: boolean;
    attachments?: FileUpload[];
    poll?: PollData;
}

export interface FileUpload {
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
    uploadedBy: GroupMember;
    uploadedAt: Date;
}

export interface Reaction {
    emoji: string;
    users: GroupMember[];
    count: number;
}

export interface PollData {
    question: string;
    options: PollOption[];
    allowMultiple: boolean;
    anonymous: boolean;
    expiresAt?: Date;
    totalVotes: number;
}

export interface PollOption {
    id: string;
    text: string;
    votes: number;
    votedBy: string[];
}

// Group Creation & Management
export interface CreateGroupData {
    name: string;
    description: string;
    type: 'public' | 'private';
    avatarUrl?: string;
    coverUrl?: string;
    tags?: string[];
    category?: string;
    maxMembers?: number;
}

export interface UpdateGroupData {
    name?: string;
    description?: string;
    avatarUrl?: string;
    coverUrl?: string;
    tags?: string[];
    category?: string;
    maxMembers?: number;
}

// Group Invitation
export interface GroupInvitation {
    id: string;
    group: Group;
    invitedBy: GroupMember;
    invitedAt: Date;
    expiresAt?: Date;
    status: 'pending' | 'accepted' | 'declined' | 'expired';
    message?: string;
}

// Group Search & Filter
export interface GroupSearchFilters {
    query?: string;
    category?: string;
    type?: 'public' | 'private' | 'all';
    tags?: string[];
    memberCount?: {
        min?: number;
        max?: number;
    };
    createdAfter?: Date;
    createdBefore?: Date;
    sortBy?: 'name' | 'memberCount' | 'createdAt' | 'lastActivity';
    sortOrder?: 'asc' | 'desc';
}

// Group State Management
export interface GroupChatState {
    messages: GroupMessage[];
    members: GroupMember[];
    settings: GroupSettings | null;
    pinnedMessages: GroupMessage[];
    searchQuery: string;
    isTyping: boolean;
    typingUsers: GroupMember[];
    showMembers: boolean;
    showSettings: boolean;
    showPinnedMessages: boolean;
    showSearchResults: boolean;
    selectedMessage: GroupMessage | null;
    replyToMessage: GroupMessage | null;
    editMessage: GroupMessage | null;
    newMessage: string;
    showEmojiPicker: boolean;
    showMentionPicker: boolean;
    showFilePicker: boolean;
    showPollDialog: boolean;
    searchResults: any[];
    isLoading: boolean;
}

// API Response Types
export interface GroupListResponse {
    success: boolean;
    data: Group[];
    total: number;
    page: number;
    limit: number;
    message?: string;
}

export interface GroupDetailResponse {
    success: boolean;
    data: Group;
    message?: string;
}

export interface GroupActionResponse {
    success: boolean;
    message: string;
    data?: any;
}

// UI State Types
export interface GroupTabState {
    activeTab: 'explore' | 'my-groups' | 'create' | 'search';
    isLoading: boolean;
    error: string | null;
}

export interface GroupListState {
    groups: Group[];
    filteredGroups: Group[];
    isLoading: boolean;
    error: string | null;
    filters: GroupSearchFilters;
    pagination: {
        page: number;
        limit: number;
        total: number;
        hasMore: boolean;
    };
}
