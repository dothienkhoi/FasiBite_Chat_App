// src/services/invitationService.ts

const API_BASE_URL = 'https://localhost:7007';

export interface Invitation {
    invitationId: number;
    groupName: string;
    groupAvatarUrl: string;
    invitedByName: string;
}

export interface InvitationsResponse {
    success: boolean;
    message: string;
    data: Invitation[];
    errors: any[] | null;
    statusCode: number;
}

export interface RespondToInvitationRequest {
    accept: boolean;
}

export interface RespondToInvitationResponse {
    success: boolean;
    message: string;
    data: any;
    errors: any[] | null;
    statusCode: number;
}

class InvitationService {
    private static getAuthHeaders(accessToken: string): HeadersInit {
        const tokenValue = accessToken.startsWith('Bearer ') ? accessToken : `Bearer ${accessToken}`;
        return {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': tokenValue
        };
    }

    /**
     * Lấy danh sách các lời mời vào nhóm đang chờ xử lý
     */
    static async getMyInvitations(accessToken: string): Promise<InvitationsResponse> {
        try {
            if (!accessToken) {
                throw new Error('No authentication token provided');
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/invitations/me`, {
                method: 'GET',
                headers: this.getAuthHeaders(accessToken),
            });

            if (!response.ok) {
                const errorText = await response.text();
                if (response.status === 401) {
                    throw new Error('Unauthorized: Invalid or expired token');
                } else if (response.status === 403) {
                    throw new Error('Forbidden: Insufficient permissions');
                } else {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
                }
            }

            const data = await response.json();

            if (data.success && Array.isArray(data.data)) {
                return {
                    success: data.success,
                    message: data.message,
                    data: data.data,
                    errors: data.errors,
                    statusCode: data.statusCode
                };
            }

            throw new Error(data.message || 'Invalid response format');
        } catch (error) {
            console.error('Error in getMyInvitations:', error);
            throw error;
        }
    }

    /**
     * Phản hồi một lời mời trực tiếp (Chấp nhận hoặc Từ chối)
     */
    static async respondToInvitation(invitationId: number, accept: boolean, accessToken: string): Promise<RespondToInvitationResponse> {
        try {
            if (!accessToken) {
                throw new Error('No authentication token provided');
            }

            const response = await fetch(`${API_BASE_URL}/api/v1/invitations/${invitationId}/respond`, {
                method: 'POST',
                headers: this.getAuthHeaders(accessToken),
                body: JSON.stringify({ accept })
            });

            if (!response.ok) {
                const errorText = await response.text();
                if (response.status === 401) {
                    throw new Error('Unauthorized: Invalid or expired token');
                } else if (response.status === 403) {
                    throw new Error('Forbidden: Insufficient permissions');
                } else if (response.status === 404) {
                    throw new Error('Không tìm thấy lời mời hoặc lời mời không dành cho bạn');
                } else {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
                }
            }

            const data = await response.json();

            return {
                success: data.success,
                message: data.message,
                data: data.data,
                errors: data.errors,
                statusCode: data.statusCode
            };
        } catch (error) {
            console.error('Error in respondToInvitation:', error);
            throw error;
        }
    }
}

export default InvitationService;
