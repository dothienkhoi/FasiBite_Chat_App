"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Video, Phone, PhoneOff, Loader2 } from 'lucide-react';
import { useVideoCall } from '@/hooks/useVideoCall';
import { useVideoCallStore } from '@/store/videoCallStore';
import { VideoCallOverlay } from './VideoCallOverlay';
import { toast } from 'sonner';

interface VideoCallButtonProps {
    conversationId: number;
    conversationName: string;
    disabled?: boolean;
}

export function VideoCallButton({ conversationId, conversationName, disabled = false }: VideoCallButtonProps) {
    const { callState, startCall, leaveCall, resetCallState } = useVideoCall();
    const [showVideoRoom, setShowVideoRoom] = useState(false);

    const handleStartCall = async () => {
        if (disabled) {
            toast.error('Không thể bắt đầu cuộc gọi trong cuộc hội thoại này');
            return;
        }

        // Clean up any existing sessions before starting a new call
        const { forceCleanupAllSessions } = useVideoCallStore.getState();
        forceCleanupAllSessions();

        const result = await startCall(conversationId, conversationName);
        if (result) {
            setShowVideoRoom(true);
        }
    };

    const handleLeaveCall = async () => {
        console.log('Manual leave call initiated');
        await leaveCall();
        setShowVideoRoom(false);
        resetCallState();

        // Force cleanup any remaining sessions
        const { forceCleanupAllSessions } = useVideoCallStore.getState();
        forceCleanupAllSessions();
    };

    const handleError = (error: string) => {
        toast.error(error);
        setShowVideoRoom(false);
        resetCallState();

        // Force cleanup any remaining sessions on error
        const { forceCleanupAllSessions } = useVideoCallStore.getState();
        forceCleanupAllSessions();
    };

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                onClick={handleStartCall}
                disabled={disabled || callState.isStarting}
                className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-400 dark:hover:text-blue-400 dark:hover:bg-blue-900/20"
                title="Bắt đầu cuộc gọi video"
            >
                {callState.isStarting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Video className="w-4 h-4" />
                )}
            </Button>

            {/* Video Call Overlay */}
            {callState.livekitToken && callState.livekitServerUrl && (
                <VideoCallOverlay
                    isOpen={showVideoRoom}
                    onClose={() => {
                        console.log('Video call overlay closed from button');
                        setShowVideoRoom(false);
                        // Force cleanup any remaining sessions
                        const { forceCleanupAllSessions } = useVideoCallStore.getState();
                        forceCleanupAllSessions();
                    }}
                    token={callState.livekitToken}
                    serverUrl={callState.livekitServerUrl}
                    roomName={conversationName}
                    onLeave={() => {
                        console.log('Video call ended from button');
                        handleLeaveCall();
                        setShowVideoRoom(false);
                        // Force cleanup any remaining sessions
                        const { forceCleanupAllSessions } = useVideoCallStore.getState();
                        forceCleanupAllSessions();
                    }}
                    onError={handleError}
                />
            )}
        </>
    );
}
