const API_BASE_URL = 'https://localhost:7007/api/v1';

// Types for Mention API
export interface MentionSuggestion {
    userId: string;
    fullName: string;
    avatarUrl?: string;
    presenceStatus: number;
}

export interface MentionSuggestionsResponse {
    success: boolean;
    message: string;
    data: MentionSuggestion[];
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

// Lấy gợi ý thành viên để @mention
export const getMentionSuggestions = async (
    accessToken: string,
    groupId: string,
    search?: string
): Promise<MentionSuggestionsResponse> => {
    const url = new URL(`${API_BASE_URL}/groups/${groupId}/mention-suggestions`);

    if (search) {
        url.searchParams.append('search', search);
    }



    const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Get mention suggestions error response:', errorText);
        throw new Error(`Failed to get mention suggestions: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    return data;
};
