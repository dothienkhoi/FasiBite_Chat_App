import { CreateGroupData, InviteCandidatesResponse, InviteUsersResponse, CreateInviteLinkRequest, InviteLinkResponse } from "@/types/group";

const API_BASE_URL = 'https://localhost:7007/api/v1';

export interface GroupResponse {
    success: boolean;
    message: string;
    data: {
        groupId: string;
        groupName: string;
        description: string;
        groupType: number;
        groupAvatarUrl?: string;
        memberCount: number;
        members: any[];
        isJoined?: boolean;
        isCreated?: boolean;
    };
    errors: any[] | null;
    statusCode: number;
}

export interface PublicGroup {
    groupId: string;
    groupName: string;
    description: string | null;
    groupAvatarUrl: string;
    memberCount: number;
}

export interface GroupListResponse {
    success: boolean;
    message: string;
    data: {
        items: PublicGroup[];
        pageNumber: number;
        pageSize: number;
        totalRecords: number;
        totalPages: number;
    };
    errors: any[] | null;
    statusCode: number;
}

export interface ApiError {
    message: string;
    status: number;
}

class GroupService {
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

    async createGroup(formData: CreateGroupData, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        // Prepare request body according to API specification
        const requestBody = {
            groupName: formData.groupName,
            description: formData.description,
            groupType: formData.groupType,
            groupAvatarUrl: formData.groupAvatarUrl || ""
        };

        const requestBodyJson = JSON.stringify(requestBody);
        console.log('Creating group with data:', formData);
        console.log('Request body (JSON):', requestBodyJson);
        console.log('API URL:', `${API_BASE_URL}/groups`);

        const response = await fetch(`${API_BASE_URL}/groups`, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
            body: requestBodyJson,
        });

        console.log('API Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        return this.handleResponse<GroupResponse>(response);
    }

    async getGroups(accessToken: string): Promise<GroupResponse[]> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Fetching groups from:', `${API_BASE_URL}/me/groups`);

        try {
            const response = await fetch(`${API_BASE_URL}/me/groups`, {
                method: 'GET',
                headers: this.getAuthHeaders(accessToken),
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', Object.fromEntries(response.headers.entries()));

            if (response.ok) {
                const result = await this.handleResponse<any>(response);
                console.log('API Response:', result);

                // Handle the API response structure according to the documentation
                if (result.success && result.data && result.data.items) {
                    return result.data.items.map((item: any) => ({
                        success: true,
                        message: 'Group retrieved successfully',
                        data: {
                            groupId: item.groupId,
                            groupName: item.groupName,
                            description: item.description || '',
                            groupType: item.groupType || 1,
                            groupAvatarUrl: item.avatarUrl || '',
                            memberCount: item.memberCount || 0,
                            members: item.members || [],
                            isJoined: true, // Since these are user's groups from /me/groups
                            isCreated: true // Since these are user's groups, they are likely created by the user
                        },
                        errors: null,
                        statusCode: 200
                    }));
                }

                return [];
            } else {
                console.log('Failed to fetch groups, status:', response.status);
                try {
                    const errorText = await response.text();
                    console.log('Error response:', errorText);
                } catch (e) {
                    console.log('Could not read error response');
                }
                throw new Error(`Failed to fetch groups: ${response.status}`);
            }
        } catch (error) {
            console.error('Error fetching groups:', error);
            throw error;
        }
    }

    async getGroupById(groupId: string, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Fetching group details from:', `${API_BASE_URL}/groups/${groupId}`);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Group details response status:', response.status);

        return this.handleResponse<GroupResponse>(response);
    }

    async updateGroup(groupId: string, formData: Partial<CreateGroupData>, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const requestBody = JSON.stringify(formData);
        console.log('Updating group with data:', formData);
        console.log('Request body (JSON):', requestBody);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
            method: 'PUT',
            headers: this.getAuthHeaders(accessToken),
            body: requestBody,
        });

        console.log('Update group response status:', response.status);

        return this.handleResponse<GroupResponse>(response);
    }

    async deleteGroup(groupId: string, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Deleting group:', groupId);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
            method: 'DELETE',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Delete group response status:', response.status);

        return this.handleResponse<GroupResponse>(response);
    }

    async getPublicGroups(accessToken: string): Promise<GroupListResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Fetching public groups from:', `${API_BASE_URL}/groups/public`);

        const response = await fetch(`${API_BASE_URL}/groups/public`, {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Public groups response status:', response.status);

        return this.handleResponse<GroupListResponse>(response);
    }

    async joinGroup(groupId: string, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Joining group:', groupId);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}/join`, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Join group response status:', response.status);

        return this.handleResponse<GroupResponse>(response);
    }

    async leaveGroup(groupId: string, accessToken: string): Promise<GroupResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Leaving group:', groupId);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}/leave`, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Leave group response status:', response.status);

        return this.handleResponse<GroupResponse>(response);
    }

    async getInviteCandidates(groupId: string, accessToken: string): Promise<InviteCandidatesResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        console.log('Fetching invite candidates for group:', groupId);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invite-candidates`, {
            method: 'GET',
            headers: this.getAuthHeaders(accessToken),
        });

        console.log('Invite candidates response status:', response.status);

        return this.handleResponse<InviteCandidatesResponse>(response);
    }

    async inviteUsers(groupId: string, userIds: string[], accessToken: string): Promise<InviteUsersResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const requestBody = JSON.stringify({ userIds });
        console.log('Inviting users to group:', groupId, 'User IDs:', userIds);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invite`, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
            body: requestBody,
        });

        console.log('Invite users response status:', response.status);

        return this.handleResponse<InviteUsersResponse>(response);
    }

    async createInviteLink(groupId: string, request: CreateInviteLinkRequest, accessToken: string): Promise<InviteLinkResponse> {
        if (!accessToken) {
            throw new Error('Access token is required');
        }

        const requestBody = JSON.stringify(request);
        console.log('Creating invite link for group:', groupId, 'Request:', request);

        const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invite-link`, {
            method: 'POST',
            headers: this.getAuthHeaders(accessToken),
            body: requestBody,
        });

        console.log('Create invite link response status:', response.status);

        return this.handleResponse<InviteLinkResponse>(response);
    }
}

export const groupService = new GroupService();

// Update group information
export const updateGroup = async (accessToken: string, groupId: string, data: {
    name?: string;
    description?: string;
    avatar?: string;
}) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(`Failed to update group: ${response.statusText}`);
    }

    return response.json();
};

// Get group members
export const getGroupMembers = async (accessToken: string, groupId: string, pageNumber: number = 1, pageSize: number = 25, searchTerm?: string) => {
    const params = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString()
    });

    if (searchTerm) {
        params.append('searchTerm', searchTerm);
    }

    const url = `${API_BASE_URL}/groups/${groupId}/members?${params}`;
    
    console.log('🔑 Access Token:', accessToken ? `${accessToken.substring(0, 20)}...` : 'null');

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    });

    

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response body:', errorText);
        throw new Error(`Failed to get group members: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Success response:', data);
    return data;
};

// Invite member to group using the correct API
export const inviteMember = async (accessToken: string, groupId: string, email: string) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invite`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ email })
    });

    if (!response.ok) {
        throw new Error(`Failed to invite member: ${response.statusText}`);
    }

    return response.json();
};

// Invite multiple users to group using the correct API
export const inviteUsersToGroup = async (accessToken: string, groupId: string, invitedUserIds: string[]) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invitations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ invitedUserIds })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Invite error response:', errorText);
        throw new Error(`Failed to invite users: ${response.status} ${response.statusText}`);
    }

    return response.json();
};

// Leave group
export const leaveGroup = async (accessToken: string, groupId: string) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/leave`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to leave group: ${response.statusText}`);
    }

    return response.json();
};

// Delete group (for admin only)
export const deleteGroup = async (accessToken: string, groupId: string) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to delete group: ${response.statusText}`);
    }

    return response.json();
};

// Create invite link for group
export const createInviteLink = async (accessToken: string, groupId: string, expiresInHours: number = 24, maxUses: number = 10) => {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/invite-links`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ expiresInHours, maxUses })
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create invite link error response:', errorText);
        throw new Error(`Failed to create invite link: ${response.status} ${response.statusText}`);
    }

    return response.json();
};
