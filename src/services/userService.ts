// src/services/userService.ts

const API_BASE_URL = 'https://localhost:7007/api/v1';

export interface UserSearchParams {
    query: string;
    excludeGroupId?: string;
    pageNumber?: number;
    pageSize?: number;
}

export interface User {
    userId: string;
    fullName: string;
    email?: string;
    avatarUrl?: string | null;
    isOnline?: boolean;
    lastSeen?: string;
}

export interface UserSearchResponse {
    success: boolean;
    message: string;
    data: {
        items: User[];
        pageNumber: number;
        pageSize: number;
        totalRecords: number;
        totalPages: number;
    };
    errors: string[] | null;
    statusCode: number;
}

// Tìm kiếm người dùng để mời vào nhóm
export const searchUsers = async (
    accessToken: string,
    params: UserSearchParams
): Promise<UserSearchResponse> => {
    // Sử dụng API đúng theo documentation: /api/v1/groups/{groupId}/invite-candidates
    if (!params.excludeGroupId) {
        throw new Error('GroupId is required for invite candidates search');
    }

    const searchParams = new URLSearchParams();

    if (params.query) {
        searchParams.append('searchTerm', params.query);
    }

    const url = `${API_BASE_URL}/groups/${params.excludeGroupId}/invite-candidates?${searchParams}`;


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
        console.error('❌ Search error response:', errorText);
        throw new Error(`Failed to search invite candidates: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();


    // Transform response to match expected format
    if (data.success && data.data) {
        return {
            success: true,
            message: data.message || 'Users found',
            data: {
                items: data.data,
                pageNumber: params.pageNumber || 1,
                pageSize: params.pageSize || 10,
                totalRecords: data.data.length,
                totalPages: 1
            },
            errors: data.errors,
            statusCode: data.statusCode || 200
        };
    }

    return {
        success: false,
        message: data.message || 'No users found',
        data: {
            items: [],
            pageNumber: 1,
            pageSize: 10,
            totalRecords: 0,
            totalPages: 0
        },
        errors: data.errors || ['No data received'],
        statusCode: data.statusCode || 404
    };
};



// Conversation interface removed - will be implemented later

export class UserService {
    private static getAuthToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('authToken');
        }
        return null;
    }

    private static getBaseUrl(): string {
        return process.env.NEXT_PUBLIC_API_URL || 'https://localhost:7007';
    }

    /**
     * Lấy thông tin người dùng hiện tại
     */
    static async getCurrentUser(): Promise<User> {
        try {
            const token = this.getAuthToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            const response = await fetch(`${this.getBaseUrl()}/api/User/me`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
            }

            const data = await response.json();

            if (data.success && data.data) {
                return {
                    userId: data.data.id,
                    fullName: data.data.fullName || `${data.data.firstName} ${data.data.lastName}`.trim(),
                    email: data.data.email,
                    avatarUrl: data.data.avatarUrl
                };
            }

            throw new Error(data.message || 'Failed to get current user');
        } catch (error) {
            console.error('Error getting current user:', error);
            throw error;
        }
    }
}
