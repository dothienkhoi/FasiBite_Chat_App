// src/services/notificationService.ts

export interface Notification {
    id: string;
    contentPreview: string;
    isRead: boolean;
    createdAt: string;
    relatedObject?: {
        objectType: number;
        objectId: string;
        navigateUrl: string;
    };
    type: number; // 1: Post, 2: Comment, 3: Group, 4: Profile, 99: General
}

export interface NotificationResponse {
    success: boolean;
    message: string;
    data: {
        items: Notification[];
        pageNumber: number;
        pageSize: number;
        totalRecords: number;
        totalPages: number;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface MarkAsReadResponse {
    success: boolean;
    message: string;
    data: string;
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface MarkAllAsReadResponse {
    success: boolean;
    message: string;
    data: string;
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export class NotificationService {
    private static getAuthToken(): string | null {
        if (typeof window !== 'undefined') {
            // Try to get token from Zustand auth store
            const authStorage = localStorage.getItem('auth-storage');
            if (authStorage) {
                try {
                    const parsed = JSON.parse(authStorage);
                    return parsed.state?.accessToken || null;
                } catch (error) {
                    console.error('Error parsing auth storage:', error);
                }
            }
            // Fallback to old method
            return localStorage.getItem('authToken');
        }
        return null;
    }

    private static getBaseUrl(): string {
        return process.env.NEXT_PUBLIC_API_URL || 'https://localhost:7007';
    }

    private static getAuthHeaders(): Record<string, string> {
        const token = this.getAuthToken();
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        return headers;
    }

    /**
     * Lấy danh sách thông báo của người dùng hiện tại (phân trang)
     * GET /api/v1/notifications/me
     */
    static async getNotifications(pageNumber: number = 1, pageSize: number = 20): Promise<NotificationResponse> {
        try {
            const token = this.getAuthToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            const url = new URL(`${this.getBaseUrl()}/api/v1/notifications/me`);
            url.searchParams.append('PageNumber', pageNumber.toString());
            url.searchParams.append('PageSize', pageSize.toString());

            const response = await fetch(url.toString(), {
                method: 'GET',
                headers: this.getAuthHeaders(),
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

            // Transform API response to match our interface
            if (data.success && data.data) {
                return {
                    success: data.success,
                    message: data.message,
                    data: {
                        items: data.data.items || [],
                        pageNumber: data.data.pageNumber || pageNumber,
                        pageSize: data.data.pageSize || pageSize,
                        totalRecords: data.data.totalRecords || 0,
                        totalPages: data.data.totalPages || 1
                    },
                    errors: data.errors,
                    statusCode: data.statusCode
                };
            }

            throw new Error(data.message || 'Invalid response format');
        } catch (error) {
            console.error('Error in getNotifications:', error);
            throw error;
        }
    }

    /**
     * Đánh dấu một thông báo cụ thể là đã đọc
     * POST /api/v1/notifications/{id}/mark-as-read
     */
    static async markAsRead(notificationId: string): Promise<MarkAsReadResponse> {
        try {
            const token = this.getAuthToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            const response = await fetch(`${this.getBaseUrl()}/api/v1/notifications/${notificationId}/mark-as-read`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();

                if (response.status === 401) {
                    throw new Error('Unauthorized: Invalid or expired token');
                } else if (response.status === 404) {
                    throw new Error('Notification not found or no access permission');
                } else {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
                }
            }

            // Check if response has content before parsing JSON
            const responseText = await response.text();
            console.log('Mark as read response text:', responseText);

            if (!responseText || responseText.trim() === '') {
                // Return success response if no content (common for mark-as-read operations)
                return {
                    success: true,
                    message: 'Notification marked as read successfully',
                    data: '',
                    errors: undefined,
                    statusCode: 200
                };
            }

            try {
                const data = JSON.parse(responseText);
                return data;
            } catch (parseError) {
                console.error('Failed to parse JSON response:', parseError);
                console.error('Response text:', responseText);
                // Return success response even if JSON parsing fails (common for mark-as-read operations)
                return {
                    success: true,
                    message: 'Notification marked as read successfully',
                    data: '',
                    errors: undefined,
                    statusCode: 200
                };
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }

    /**
     * Đánh dấu tất cả thông báo chưa đọc của người dùng là đã đọc
     * POST /api/v1/notifications/me/mark-all-as-read
     */
    static async markAllAsRead(): Promise<MarkAllAsReadResponse> {
        try {
            const token = this.getAuthToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            const response = await fetch(`${this.getBaseUrl()}/api/v1/notifications/me/mark-all-as-read`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
            });

            if (!response.ok) {
                const errorText = await response.text();

                if (response.status === 401) {
                    throw new Error('Unauthorized: Invalid or expired token');
                } else {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
                }
            }

            // Check if response has content before parsing JSON
            const responseText = await response.text();
            console.log('Mark all as read response text:', responseText);

            if (!responseText || responseText.trim() === '') {
                // Return success response if no content (common for mark-as-read operations)
                return {
                    success: true,
                    message: 'All notifications marked as read successfully',
                    data: '',
                    errors: undefined,
                    statusCode: 200
                };
            }

            try {
                const data = JSON.parse(responseText);
                return data;
            } catch (parseError) {
                console.error('Failed to parse JSON response:', parseError);
                console.error('Response text:', responseText);
                // Return success response even if JSON parsing fails (common for mark-as-read operations)
                return {
                    success: true,
                    message: 'All notifications marked as read successfully',
                    data: '',
                    errors: undefined,
                    statusCode: 200
                };
            }
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            throw error;
        }
    }

    /**
     * Lấy số lượng thông báo chưa đọc
     */
    static async getUnreadCount(): Promise<number> {
        try {
            const response = await this.getNotifications(1, 1);
            if (response.success && response.data) {
                // Count unread notifications from the first page
                return response.data.items.filter(n => !n.isRead).length;
            }
            return 0;
        } catch (error) {
            console.error('Error getting unread count:', error);
            return 0;
        }
    }
}
