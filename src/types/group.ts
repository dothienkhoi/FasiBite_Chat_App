export interface Group {
    groupId: string;
    groupName: string;
    description: string;
    groupAvatarUrl?: string;
    coverImage?: string;
    memberCount: number;
    isJoined: boolean;
    isCreated: boolean;
    groupType: number; // 1 = public, 0 = private
    members: GroupMember[];
    tags: string[];
    createdAt: string;
    updatedAt: string;
}

export interface GroupMember {
    userId: string;
    fullName: string;
    avatarUrl?: string;
    role: number; // 3 = admin, 2 = moderator, 1 = member
}

export interface GroupFilters {
    searchQuery: string;
    category: string;
    privacy: 'all' | 'public' | 'private';
    showJoinedOnly: boolean;
}

export interface GroupState {
    groups: Group[];
    filteredGroups: Group[];
    isLoading: boolean;
    error: string | null;
    filters: GroupFilters;
}

export interface CreateGroupData {
    groupName: string;
    description: string;
    groupType: number; // 1 = public, 0 = private
    groupAvatarUrl?: string;
}

// API Response interfaces
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    errors: ApiError[] | null;
    statusCode: number;
}

export interface ApiError {
    errorCode: string;
    message: string;
}

export interface GroupListResponse {
    items: Group[];
    pageNumber: number;
    pageSize: number;
    totalRecords: number;
    totalPages: number;
}

// Invite candidates types
export interface InviteCandidate {
    userId: string;
    fullName: string;
    avatarUrl?: string;
}

export interface InviteCandidatesResponse {
    success: boolean;
    message: string;
    data: InviteCandidate[];
    errors: ApiError[] | null;
    statusCode: number;
}

export interface InviteUsersRequest {
    userIds: string[];
}

export interface InviteUsersResponse {
    success: boolean;
    message: string;
    data: null; // API returns null for data on success
    errors: ApiError[] | null;
    statusCode: number;
}

// Invite link types
export interface CreateInviteLinkRequest {
    expiresInHours: number;
    maxUses: number;
}

export interface InviteLinkData {
    invitationCode: string;
    fullUrl: string;
}

export interface InviteLinkResponse {
    success: boolean;
    message: string;
    data: InviteLinkData;
    errors: ApiError[] | null;
    statusCode: number;
}
