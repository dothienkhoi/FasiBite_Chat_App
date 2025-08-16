const API_BASE_URL = 'https://localhost:7007/api/v1';

// Types for Poll API
export interface CreatePollRequest {
    question: string;
    options: string[];
    closesAt?: string;
    allowMultipleChoices?: boolean;
}

export interface PollOption {
    optionId: number;
    optionText: string;
    voteCount: number;
    voters: Array<{
        userId: string;
        fullName: string;
        avatarUrl?: string;
    }>;
    hasVotedByCurrentUser: boolean;
}

export interface PollDetails {
    pollId: number;
    question: string;
    isClosed: boolean;
    closesAt?: string;
    totalVoteCount: number;
    options: PollOption[];
}

export interface PollMessage {
    id: string;
    conversationId: number;
    sender: {
        userId: string;
        displayName: string;
        avatarUrl?: string;
    };
    content: string;
    messageType: number;
    sentAt: string;
    isDeleted: boolean;
    attachments: Array<{
        fileId: number;
        fileName: string;
        storageUrl: string;
        fileType: string;
        fileSize: number;
    }>;
    reactions: Array<{
        userId: string;
        reactionCode: string;
        reactedAt: string;
    }>;
    parentMessageId?: string;
    parentMessage?: {
        senderName: string;
        contentSnippet: string;
    };
}

export interface CreatePollResponse {
    success: boolean;
    message: string;
    data: {
        pollId: number;
        pollMessage: PollMessage;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface GetPollResponse {
    success: boolean;
    message: string;
    data: PollDetails;
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface VotePollRequest {
    pollOptionId: number | null; // null để rút phiếu
}

// 1. Tạo cuộc bình chọn mới
export const createPoll = async (
    accessToken: string,
    conversationId: number,
    pollData: CreatePollRequest
): Promise<CreatePollResponse> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/polls`;
    console.log('🗳️ Creating poll with URL:', url);
    console.log('📊 Poll data:', pollData);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(pollData)
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Create poll error response:', errorText);
        throw new Error(`Failed to create poll: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Create poll response:', data);
    return data;
};

// 2. Lấy thông tin chi tiết cuộc bình chọn
export const getPollDetails = async (
    accessToken: string,
    conversationId: number,
    pollId: number
): Promise<GetPollResponse> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/polls/${pollId}`;


    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Get poll details error response:', errorText);
        throw new Error(`Failed to get poll details: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Get poll details response:', data);
    return data;
};

// 3. Bỏ phiếu cho một lựa chọn
export const votePoll = async (
    accessToken: string,
    conversationId: number,
    pollId: number,
    pollOptionId: number | null
): Promise<any> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/polls/${pollId}/vote`;
    console.log('🗳️ Voting poll with URL:', url);
    console.log('📊 Vote data:', { pollOptionId });

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ pollOptionId })
    });

    console.log('📡 Vote poll response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Vote poll error response:', errorText);
        throw new Error(`Failed to vote poll: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Vote poll response:', data);
    return data;
};

// 4. Đóng cuộc bình chọn
export const closePoll = async (
    accessToken: string,
    conversationId: number,
    pollId: number
): Promise<any> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/polls/${pollId}/close`;
    console.log('🔒 Closing poll with URL:', url);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });

    console.log('📡 Close poll response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Close poll error response:', errorText);
        throw new Error(`Failed to close poll: ${response.status} ${response.statusText}`);
    }

    // Handle 204 No Content response
    if (response.status === 204) {
        console.log('✅ Poll closed successfully (204 No Content)');
        return { success: true, message: 'Poll closed successfully' };
    }

    // Try to parse JSON for other successful responses
    try {
        const data = await response.json();
        console.log('✅ Close poll response:', data);
        return data;
    } catch (error) {
        console.log('✅ Poll closed successfully (no JSON response)');
        return { success: true, message: 'Poll closed successfully' };
    }
};
