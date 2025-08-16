// ===============================
// GROUP TYPES
// ===============================

export interface Group {
    id: string;
    groupName: string;
    description: string;
    groupType: number; // 0: Public, 1: Private
    memberCount: number;
    isJoined: boolean;
    isAdmin: boolean;
    isModerator?: boolean;
    createdAt: string;
    avatar?: string;
    groupAvatar?: string;
    postCount?: number;
    adminCount?: number;
    maxMembers?: number;
}

export interface GroupMember {
    id: string;
    user: {
        id: string;
        fullName: string;
        email: string;
        avatarUrl?: string;
    };
    userId: string;
    userName: string;
    email: string;
    role: string; // Admin, Member, etc.
    isAdmin: boolean;
    isModerator: boolean;
    joinedAt: string;
    avatar?: string;
    isOnline?: boolean;
}

export interface GroupInvitation {
    id: string;
    groupId: string;
    groupName: string;
    inviterName: string;
    invitedAt: string;
    expiresAt?: string;
    status: 'Pending' | 'Accepted' | 'Declined';
}

export interface CreateGroupData {
    groupName: string;
    description: string;
    groupType: number; // 1 = public, 0 = private
    groupAvatarUrl?: string;
}

export interface InviteCandidate {
    id: string;
    userName: string;
    email: string;
    avatar?: string;
    isInvited?: boolean;
}

export interface InviteLink {
    id: string;
    groupId: string;
    code: string;
    expiresAt: string;
    maxUses: number;
    currentUses: number;
    isActive: boolean;
    createdAt: string;
}

export interface CreateInviteLinkData {
    expiresInHours: number;
    maxUses: number;
}

// ===============================
// POST TYPES
// ===============================

export interface Post {
    id: string;
    title: string;
    contentMarkdown: string;
    contentHtml?: string;
    authorId: string;
    authorName: string;
    authorAvatar?: string;
    groupId: string;
    groupName: string;
    createdAt: string;
    updatedAt?: string;
    likeCount: number;
    commentCount: number;
    isLiked: boolean;
    attachments?: PostAttachment[];
    tags?: string[];
}

export interface PostAttachment {
    id: number;
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize: number;
}

export interface CreatePostData {
    title: string;
    contentMarkdown: string;
    attachmentFileIds?: number[];
}

// ===============================
// FILE TYPES
// ===============================

export interface FileUpload {
    id: string;
    fileName: string;
    originalFileName: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    uploadedAt: string;
    uploadedBy?: string;
    conversationId?: string;
    isImage?: boolean;
    isVideo?: boolean;
    isAudio?: boolean;
    isDocument?: boolean;
    thumbnailUrl?: string;
    downloadUrl?: string;
}

export interface FileUploadResponse {
    success: boolean;
    data?: FileUpload;
    message?: string;
    errors?: any[];
}

export interface MultipleFileUploadResponse {
    success: boolean;
    data?: FileUpload[];
    message?: string;
    errors?: any[];
}

export interface FilePreview {
    id: string;
    file: File;
    preview: string;
    type: 'image' | 'video' | 'audio' | 'document';
    uploading: boolean;
    uploaded: boolean;
    error?: string;
    progress?: number;
}

export interface PostComment {
    id: string;
    postId: string;
    content: string;
    authorId: string;
    authorName: string;
    authorAvatar?: string;
    createdAt: string;
    updatedAt?: string;
    parentCommentId?: number;
    likeCount: number;
    isLiked: boolean;
    replies?: PostComment[];
}

export interface CreateCommentData {
    content: string;
    parentCommentId?: number;
}

// ===============================
// API RESPONSE TYPES
// ===============================

export interface GroupsResponse {
    data: Group[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    hasNextPage: boolean;
}

export interface PostsResponse {
    data: Post[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    hasNextPage: boolean;
}

export interface MembersResponse {
    data: GroupMember[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    hasNextPage: boolean;
}

// ===============================
// FILTER & SEARCH TYPES
// ===============================

export interface GroupFilters {
    searchTerm?: string;
    groupType?: number;
    pageNumber?: number;
    pageSize?: number;
}

export interface PostFilters {
    searchTerm?: string;
    authorId?: string;
    pageNumber?: number;
    pageSize?: number;
}

export interface MemberFilters {
    searchTerm?: string;
    role?: string;
    pageNumber?: number;
    pageSize?: number;
}

