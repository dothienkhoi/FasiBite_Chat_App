const API_BASE_URL = 'https://localhost:7007/api/v1';

export interface AttachmentFile {
    file: File;
    preview?: string;
    type: 'image' | 'video' | 'file';
    size: number;
}

export interface UploadedFile {
    fileId: number;
    fileName: string;
    storageUrl: string;
    fileType: string;
    fileSize: number;
}

export interface UploadResponse {
    success: boolean;
    message: string;
    data: Array<{
        id: string;
        conversationId: number;
        sender: {
            userId: string;
            displayName: string;
            avatarUrl: string | null;
        };
        content: string;
        messageType: number;
        sentAt: string;
        isDeleted: boolean;
        attachments: UploadedFile[];
        reactions: any[];
        parentMessageId: string | null;
        parentMessage: any | null;
    }>;
    errors: any[] | null;
    statusCode: number;
}

class FileUploadService {
    private getAuthHeaders(accessToken: string) {
        return {
            'Authorization': `Bearer ${accessToken}`,
        };
    }

    private async handleResponse<T>(response: Response): Promise<T> {
        console.log('=== Response Debug ===');
        console.log('Response status:', response.status);
        console.log('Response status text:', response.statusText);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Upload error response:', errorText);
            throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const responseText = await response.text();
        console.log('Upload response text:', responseText);

        if (!responseText.trim()) {
            console.error('Empty response received');
            throw new Error('Empty response from server');
        }

        try {
            const parsed = JSON.parse(responseText);
            console.log('Parsed response:', parsed);
            return parsed;
        } catch (error) {
            console.error('Failed to parse upload response:', error);
            console.error('Response text was:', responseText);
            throw new Error('Invalid response format - not valid JSON');
        }
    }

    async uploadFiles(
        conversationId: number,
        files: AttachmentFile[],
        accessToken: string
    ): Promise<UploadResponse> {
        const url = `${API_BASE_URL}/conversations/${conversationId}/files`;

        console.log('=== File Upload Debug ===');
        console.log('URL:', url);
        console.log('Conversation ID:', conversationId);
        console.log('Access Token:', accessToken ? 'exists' : 'missing');
        console.log('Files to upload:', files.map(f => ({
            name: f.file.name,
            type: f.type,
            size: f.size,
            fileType: f.file.type
        })));

        const formData = new FormData();

        // Add all files to form data
        files.forEach((attachmentFile, index) => {
            console.log(`Adding file ${index + 1}:`, attachmentFile.file.name);
            formData.append('files', attachmentFile.file);
        });

        // Log FormData contents (for debugging)
        console.log('FormData entries:');
        for (let [key, value] of formData.entries()) {
            console.log(`${key}:`, value instanceof File ? `${value.name} (${value.size} bytes)` : value);
        }

        try {
            console.log('Making fetch request...');
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    ...this.getAuthHeaders(accessToken),
                    // Don't set Content-Type for FormData, let browser set it with boundary
                },
                body: formData,
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', Object.fromEntries(response.headers.entries()));

            return await this.handleResponse<UploadResponse>(response);
        } catch (error) {
            console.error('File upload error:', error);
            throw error;
        }
    }
}

export const fileUploadService = new FileUploadService();
