"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Video, Phone, PhoneOff, Loader2 } from 'lucide-react';
import { useVideoCall } from '@/hooks/useVideoCall';
import { VideoCallOverlay } from './VideoCallOverlay';
import { toast } from 'sonner';

interface VideoCallMessageProps {
    content: string;
    sessionId: string;
    conversationName: string;
    isInitiator: boolean;
}

export function VideoCallMessage({ content, sessionId, conversationName, isInitiator }: VideoCallMessageProps) {
    const { callState, joinCall, leaveCall, resetCallState } = useVideoCall();
    const [showVideoRoom, setShowVideoRoom] = useState(false);

    const handleJoinCall = async () => {
        // Check if already in this call
        if (callState.isInCall && callState.sessionId === sessionId) {
            setShowVideoRoom(true);
            return;
        }

        const result = await joinCall(sessionId);
        if (result) {
            setShowVideoRoom(true);
        }
    };

    const handleLeaveCall = async () => {
        await leaveCall();
        setShowVideoRoom(false);
        resetCallState();
    };

    const handleError = (error: string) => {
        toast.error(error);
        setShowVideoRoom(false);
        resetCallState();
    };

    // Parse video call data from content
    let videoCallData: any = null;
    try {
        videoCallData = JSON.parse(content);
    } catch (e) {
        console.error('Failed to parse video call data:', e);
    }

    if (!videoCallData?.videoCallSessionId) {
        return (
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tin nhắn video call không hợp lệ
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <Video className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white">
                                {isInitiator ? 'Bạn đã bắt đầu' : 'Cuộc gọi video'}
                            </span>
                            <span className="text-xs text-gray-500">
                                {isInitiator ? 'cuộc gọi video' : 'đang diễn ra'}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {isInitiator
                                ? 'Cuộc gọi video đã được tạo thành công'
                                : 'Nhấn tham gia để vào cuộc gọi'
                            }
                        </p>
                        <div className="flex items-center gap-2">
                            {!isInitiator && (
                                <Button
                                    size="sm"
                                    onClick={handleJoinCall}
                                    disabled={callState.isJoining}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    {callState.isJoining ? (
                                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    ) : (
                                        <Phone className="w-4 h-4 mr-2" />
                                    )}
                                    Tham gia
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-gray-600 dark:text-gray-400"
                            >
                                <Video className="w-4 h-4 mr-2" />
                                Chi tiết
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Video Call Overlay */}
            {callState.livekitToken && callState.livekitServerUrl && (
                <VideoCallOverlay
                    isOpen={showVideoRoom}
                    onClose={() => setShowVideoRoom(false)}
                    token={callState.livekitToken}
                    serverUrl={callState.livekitServerUrl}
                    roomName={conversationName}
                    onLeave={handleLeaveCall}
                    onError={handleError}
                />
            )}
        </>
    );
}
