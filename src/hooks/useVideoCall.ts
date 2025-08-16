import { useState, useCallback, useEffect } from 'react';
import { startVideoCall, joinVideoCall, leaveVideoCall, getCallHistory, checkCallStatus } from '@/services/videoCallService';
import { useAuthStore } from '@/store/authStore';
import { useVideoCallStore, VideoCallSession } from '@/store/videoCallStore';
import { toast } from 'sonner';

export interface VideoCallState {
    isInCall: boolean;
    sessionId: string | null;
    livekitToken: string | null;
    livekitServerUrl: string | null;
    isStarting: boolean;
    isJoining: boolean;
    isLeaving: boolean;
    error: string | null;
}

export function useVideoCall() {
    const { accessToken } = useAuthStore();
    const {
        activeSessions,
        currentSessionId,
        addSession,
        updateSession,
        removeSession,
        setCurrentSession,
        getSession,
        getSessionByConversation,
        cleanupInvalidSessions,
        isInCall
    } = useVideoCallStore();

    const [callState, setCallState] = useState<VideoCallState>({
        isInCall: false,
        sessionId: null,
        livekitToken: null,
        livekitServerUrl: null,
        isStarting: false,
        isJoining: false,
        isLeaving: false,
        error: null
    });

    // Sync local state with store
    useEffect(() => {
        if (currentSessionId) {
            const session = getSession(currentSessionId);
            if (session && session.isActive) {
                setCallState(prev => ({
                    ...prev,
                    isInCall: true,
                    sessionId: session.sessionId,
                    livekitToken: session.livekitToken,
                    livekitServerUrl: session.livekitServerUrl
                }));
            }
        } else {
            setCallState(prev => ({
                ...prev,
                isInCall: false,
                sessionId: null,
                livekitToken: null,
                livekitServerUrl: null
            }));
        }
    }, [currentSessionId, getSession]);

    // Clean up invalid sessions on mount
    useEffect(() => {
        cleanupInvalidSessions();
    }, [cleanupInvalidSessions]); // Run on mount and when cleanup function changes

    const startCall = useCallback(async (conversationId: number, conversationName: string = '') => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return null;
        }

        // Check if already in a call for this conversation
        const existingSession = getSessionByConversation(conversationId);
        if (existingSession && existingSession.isActive) {
            setCurrentSession(existingSession.sessionId);
            toast.info('Đã tham gia lại cuộc gọi hiện tại');
            return existingSession;
        }

        setCallState(prev => ({ ...prev, isStarting: true, error: null }));

        try {
            const response = await startVideoCall(accessToken, conversationId);

            if (response.success) {
                const { videoCallSessionId, livekitToken, livekitServerUrl } = response.data;

                // Create session in store
                const session: VideoCallSession = {
                    sessionId: videoCallSessionId,
                    conversationId,
                    conversationName,
                    livekitToken,
                    livekitServerUrl,
                    startedAt: new Date().toISOString(),
                    isActive: true
                };

                addSession(session);

                setCallState({
                    isInCall: true,
                    sessionId: videoCallSessionId,
                    livekitToken,
                    livekitServerUrl,
                    isStarting: false,
                    isJoining: false,
                    isLeaving: false,
                    error: null
                });

                toast.success('Đã bắt đầu cuộc gọi video');
                return response.data;
            } else {
                throw new Error(response.message || 'Không thể bắt đầu cuộc gọi');
            }
        } catch (error) {
            console.error('Error starting video call:', error);
            const errorMessage = error instanceof Error ? error.message : 'Có lỗi xảy ra khi bắt đầu cuộc gọi';

            setCallState(prev => ({
                ...prev,
                isStarting: false,
                error: errorMessage
            }));

            toast.error(errorMessage);
            return null;
        }
    }, [accessToken, addSession, getSessionByConversation, setCurrentSession]);

    const joinCall = useCallback(async (sessionId: string) => {
        if (!accessToken) {
            toast.error('Không có quyền truy cập');
            return null;
        }

        // Check if session exists in store
        const existingSession = getSession(sessionId);
        if (existingSession && existingSession.isActive) {
            setCurrentSession(sessionId);
            setCallState({
                isInCall: true,
                sessionId,
                livekitToken: existingSession.livekitToken,
                livekitServerUrl: existingSession.livekitServerUrl,
                isStarting: false,
                isJoining: false,
                isLeaving: false,
                error: null
            });
            toast.success('Đã tham gia lại cuộc gọi video');
            return existingSession;
        }

        setCallState(prev => ({ ...prev, isJoining: true, error: null }));

        try {
            const response = await joinVideoCall(accessToken, sessionId);

            if (response.success) {
                const { livekitToken, livekitServerUrl } = response.data;

                // Update or create session in store
                if (existingSession) {
                    updateSession(sessionId, {
                        livekitToken,
                        livekitServerUrl,
                        isActive: true
                    });
                }

                setCurrentSession(sessionId);
                setCallState({
                    isInCall: true,
                    sessionId,
                    livekitToken,
                    livekitServerUrl,
                    isStarting: false,
                    isJoining: false,
                    isLeaving: false,
                    error: null
                });

                toast.success('Đã tham gia cuộc gọi video');
                return response.data;
            } else {
                throw new Error(response.message || 'Không thể tham gia cuộc gọi');
            }
        } catch (error) {
            console.error('Error joining video call:', error);
            const errorMessage = error instanceof Error ? error.message : 'Có lỗi xảy ra khi tham gia cuộc gọi';

            setCallState(prev => ({
                ...prev,
                isJoining: false,
                error: errorMessage
            }));

            toast.error(errorMessage);
            return null;
        }
    }, [accessToken, getSession, setCurrentSession, updateSession]);

    const leaveCall = useCallback(async () => {
        console.log('Leave call called, sessionId:', callState.sessionId);

        if (!accessToken || !callState.sessionId) {
            console.log('No sessionId, just resetting state');
            setCallState(prev => ({
                ...prev,
                isInCall: false,
                sessionId: null,
                livekitToken: null,
                livekitServerUrl: null
            }));
            setCurrentSession(null);
            return;
        }

        setCallState(prev => ({ ...prev, isLeaving: true }));

        try {
            console.log('Calling leaveVideoCall API...');
            await leaveVideoCall(accessToken, callState.sessionId);

            // Remove session completely from store instead of just marking as inactive
            removeSession(callState.sessionId);
            setCurrentSession(null);

            toast.success('Đã rời khỏi cuộc gọi');
        } catch (error) {
            console.error('Error leaving video call:', error);
            // Still reset state even if API call fails
            toast.error('Có lỗi khi rời khỏi cuộc gọi');

            // Remove session even if API fails
            removeSession(callState.sessionId);
        } finally {
            console.log('Resetting call state after leave');
            setCallState({
                isInCall: false,
                sessionId: null,
                livekitToken: null,
                livekitServerUrl: null,
                isStarting: false,
                isJoining: false,
                isLeaving: false,
                error: null
            });
        }
    }, [accessToken, callState.sessionId, setCurrentSession, removeSession]);

    const resetCallState = useCallback(() => {
        setCallState({
            isInCall: false,
            sessionId: null,
            livekitToken: null,
            livekitServerUrl: null,
            isStarting: false,
            isJoining: false,
            isLeaving: false,
            error: null
        });
        setCurrentSession(null);
    }, [setCurrentSession]);

    const verifyCallStatus = useCallback(async (conversationId: number) => {
        // Since the server endpoint doesn't exist, we'll just check local state
        const session = getSessionByConversation(conversationId);
        if (session && session.isActive && session.livekitToken && session.livekitServerUrl) {
            return true;
        }
        return false;
    }, [getSessionByConversation]);

    return {
        callState,
        startCall,
        joinCall,
        leaveCall,
        resetCallState,
        // Add store methods for external use
        isInCall: (conversationId?: number) => isInCall(conversationId),
        getSessionByConversation,
        removeSession,
        cleanupInvalidSessions,
        forceCleanupAllSessions: useVideoCallStore.getState().forceCleanupAllSessions,
        verifyCallStatus,
        activeSessions
    };
}
