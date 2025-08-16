"use client";

import { useVideoCall } from '@/hooks/useVideoCall';
import { useVideoCallStore } from '@/store/videoCallStore';
import { Button } from '@/components/ui/button';
import { Video, Phone } from 'lucide-react';
import { VideoCallOverlay } from './VideoCallOverlay';
import { useState, useEffect } from 'react';

interface ActiveVideoCallIndicatorProps {
    conversationId: number;
    conversationName: string;
}

export function ActiveVideoCallIndicator({ conversationId, conversationName }: ActiveVideoCallIndicatorProps) {
    const { isInCall, getSessionByConversation, activeSessions, removeSession } = useVideoCall();
    const [showVideoRoom, setShowVideoRoom] = useState(false);

    // Check if there's an active call for this conversation
    const activeSession = getSessionByConversation(conversationId);
    const hasActiveCall = isInCall(conversationId);

    // Clean up invalid sessions
    useEffect(() => {
        if (activeSession && (!activeSession.isActive || !activeSession.livekitToken || !activeSession.livekitServerUrl)) {
            console.log('Cleaning up invalid session:', activeSession.sessionId);
            removeSession(activeSession.sessionId);
        }
    }, [activeSession, removeSession]);

    // Force cleanup on mount to ensure no stale sessions
    useEffect(() => {
        const cleanup = () => {
            if (activeSession && !activeSession.isActive) {
                console.log('Force cleaning up inactive session on mount:', activeSession.sessionId);
                removeSession(activeSession.sessionId);
            }

            // Check if session has valid tokens
            if (activeSession && (!activeSession.livekitToken || !activeSession.livekitServerUrl)) {
                console.log('Session missing tokens, removing:', activeSession.sessionId);
                removeSession(activeSession.sessionId);
            }
        };

        // Run cleanup after a short delay to ensure store is properly initialized
        const timeoutId = setTimeout(cleanup, 100);
        return () => clearTimeout(timeoutId);
    }, [activeSession, removeSession]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            // Clean up any invalid sessions when component unmounts
            if (activeSession && (!activeSession.isActive || !activeSession.livekitToken || !activeSession.livekitServerUrl)) {
                console.log('Cleaning up invalid session on unmount:', activeSession.sessionId);
                removeSession(activeSession.sessionId);
            }
        };
    }, [activeSession, removeSession]);

    // Periodic status check
    useEffect(() => {
        if (!activeSession) return;

        const checkStatus = () => {
            // Check if session is still valid
            if (!activeSession.isActive || !activeSession.livekitToken || !activeSession.livekitServerUrl) {
                console.log('Periodic check: Session is invalid, removing:', activeSession.sessionId);
                removeSession(activeSession.sessionId);
            }
        };

        // Check every 30 seconds instead of 10 to reduce overhead
        const intervalId = setInterval(checkStatus, 30000);

        return () => clearInterval(intervalId);
    }, [activeSession, removeSession]);

    // Debug logging
    console.log('ActiveVideoCallIndicator Debug:', {
        conversationId,
        hasActiveCall,
        activeSession: activeSession ? {
            sessionId: activeSession.sessionId,
            isActive: activeSession.isActive,
            hasToken: !!activeSession.livekitToken,
            hasServerUrl: !!activeSession.livekitServerUrl
        } : null
    });

    // Only show if session exists, is active, and has valid tokens
    if (!hasActiveCall || !activeSession || !activeSession.isActive || !activeSession.livekitToken || !activeSession.livekitServerUrl) {
        // If session exists but is invalid, remove it
        if (activeSession && (!activeSession.isActive || !activeSession.livekitToken || !activeSession.livekitServerUrl)) {
            console.log('Removing invalid session:', activeSession.sessionId);
            removeSession(activeSession.sessionId);
        }
        return null;
    }

    const handleRejoinCall = () => {
        setShowVideoRoom(true);
    };

    const handleCloseVideoRoom = () => {
        setShowVideoRoom(false);
    };

    return (
        <>
            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <Video className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    Cuộc gọi video đang hoạt động
                </span>
                <Button
                    size="sm"
                    onClick={handleRejoinCall}
                    className="ml-auto bg-green-600 hover:bg-green-700 text-white text-xs"
                >
                    <Phone className="w-3 h-3 mr-1" />
                    Tham gia lại
                </Button>
            </div>

            {/* Video Call Overlay */}
            {activeSession.livekitToken && activeSession.livekitServerUrl && (
                <VideoCallOverlay
                    isOpen={showVideoRoom}
                    onClose={() => {
                        console.log('Video call overlay closed');
                        setShowVideoRoom(false);
                        // Force cleanup the session when overlay is closed
                        removeSession(activeSession.sessionId);
                    }}
                    token={activeSession.livekitToken}
                    serverUrl={activeSession.livekitServerUrl}
                    roomName={conversationName}
                    onLeave={() => {
                        console.log('Video call ended from overlay');
                        handleCloseVideoRoom();
                        // Force cleanup the session
                        removeSession(activeSession.sessionId);
                    }}
                    onError={(error: string) => {
                        console.error('Video call error:', error);
                        setShowVideoRoom(false);
                        // Force cleanup the session on error
                        removeSession(activeSession.sessionId);
                    }}
                />
            )}
        </>
    );
}
