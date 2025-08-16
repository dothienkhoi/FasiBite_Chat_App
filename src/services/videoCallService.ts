const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://localhost:7007/api/v1';

// Types for Video Call API
export interface StartVideoCallResponse {
    success: boolean;
    message: string;
    data: {
        videoCallSessionId: string;
        livekitToken: string;
        livekitServerUrl: string;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface JoinVideoCallResponse {
    success: boolean;
    message: string;
    data: {
        livekitToken: string;
        livekitServerUrl: string;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface LeaveVideoCallResponse {
    success: boolean;
    message: string;
    data: null;
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export interface CallHistoryItem {
    videoCallSessionId: string;
    initiatorUserId: string;
    initiatorName: string;
    startedAt: string;
    endedAt: string;
    durationInMinutes: number;
    participantCount: number;
}

export interface CallHistoryResponse {
    success: boolean;
    message: string;
    data: CallHistoryItem[];
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

// 1. Bắt đầu một phiên gọi video mới trong cuộc hội thoại
export const startVideoCall = async (
    accessToken: string,
    conversationId: number
): Promise<StartVideoCallResponse> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/calls`;
    console.log('📞 Starting video call with URL:', url);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Start video call error response:', errorText);
        throw new Error(`Failed to start video call: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Start video call response:', data);
    return data;
};

// 2. Tham gia một phiên gọi video đang diễn ra
export const joinVideoCall = async (
    accessToken: string,
    sessionId: string
): Promise<JoinVideoCallResponse> => {
    const url = `${API_BASE_URL}/video-calls/${sessionId}/join`;
    console.log('📞 Joining video call with URL:', url);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Join video call error response:', errorText);
        throw new Error(`Failed to join video call: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Join video call response:', data);
    return data;
};

// 3. Ghi nhận người dùng rời khỏi phiên gọi
export const leaveVideoCall = async (
    accessToken: string,
    sessionId: string
): Promise<LeaveVideoCallResponse> => {
    const url = `${API_BASE_URL}/video-calls/${sessionId}/leave`;
    console.log('📞 Leaving video call with URL:', url);

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    });



    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Leave video call error response:', errorText);
        throw new Error(`Failed to leave video call: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Leave video call response:', data);
    return data;
};

// 4. Lấy lịch sử các cuộc gọi đã diễn ra trong cuộc hội thoại
export const getCallHistory = async (
    accessToken: string,
    conversationId: number
): Promise<CallHistoryResponse> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/call-history`;
    console.log('📞 Getting call history with URL:', url);

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });

    console.log('📡 Get call history response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Get call history error response:', errorText);
        throw new Error(`Failed to get call history: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Get call history response:', data);
    return data;
};

// 5. Kiểm tra trạng thái cuộc gọi hiện tại
export interface CheckCallStatusResponse {
    success: boolean;
    message: string;
    data: {
        isActive: boolean;
        sessionId?: string;
        participantCount?: number;
    };
    errors?: Array<{
        errorCode: string;
        message: string;
    }>;
    statusCode: number;
}

export const checkCallStatus = async (
    accessToken: string,
    conversationId: number
): Promise<CheckCallStatusResponse> => {
    const url = `${API_BASE_URL}/conversations/${conversationId}/call-status`;
    console.log('📞 Checking call status with URL:', url);

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });

    console.log('📡 Check call status response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Check call status error response:', errorText);
        throw new Error(`Failed to check call status: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('✅ Check call status response:', data);
    return data;
};
