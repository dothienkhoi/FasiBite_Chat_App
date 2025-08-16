import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface VideoCallSession {
    sessionId: string;
    conversationId: number;
    conversationName: string;
    livekitToken: string;
    livekitServerUrl: string;
    startedAt: string;
    isActive: boolean;
}

interface VideoCallState {
    activeSessions: VideoCallSession[];
    currentSessionId: string | null;

    // Actions
    addSession: (session: VideoCallSession) => void;
    updateSession: (sessionId: string, updates: Partial<VideoCallSession>) => void;
    removeSession: (sessionId: string) => void;
    setCurrentSession: (sessionId: string | null) => void;
    getSession: (sessionId: string) => VideoCallSession | undefined;
    getSessionByConversation: (conversationId: number) => VideoCallSession | undefined;
    clearAllSessions: () => void;
    forceCleanupAllSessions: () => void;
    cleanupInvalidSessions: () => void;
    isInCall: (conversationId?: number) => boolean;
}

export const useVideoCallStore = create<VideoCallState>()(
    persist(
        (set, get) => ({
            activeSessions: [],
            currentSessionId: null,

            addSession: (session: VideoCallSession) => {
                set((state) => {
                    // Remove any existing session for this conversation
                    const filteredSessions = state.activeSessions.filter(
                        s => s.conversationId !== session.conversationId
                    );

                    return {
                        activeSessions: [...filteredSessions, session],
                        currentSessionId: session.sessionId
                    };
                });
            },

            updateSession: (sessionId: string, updates: Partial<VideoCallSession>) => {
                set((state) => ({
                    activeSessions: state.activeSessions.map(session =>
                        session.sessionId === sessionId
                            ? { ...session, ...updates }
                            : session
                    )
                }));
            },

            removeSession: (sessionId: string) => {
                set((state) => {
                    const newSessions = state.activeSessions.filter(
                        s => s.sessionId !== sessionId
                    );

                    return {
                        activeSessions: newSessions,
                        currentSessionId: state.currentSessionId === sessionId
                            ? (newSessions.length > 0 ? newSessions[0].sessionId : null)
                            : state.currentSessionId
                    };
                });
            },

            setCurrentSession: (sessionId: string | null) => {
                set({ currentSessionId: sessionId });
            },

            getSession: (sessionId: string) => {
                return get().activeSessions.find(s => s.sessionId === sessionId);
            },

            getSessionByConversation: (conversationId: number) => {
                return get().activeSessions.find(s => s.conversationId === conversationId);
            },

            clearAllSessions: () => {
                set({ activeSessions: [], currentSessionId: null });
            },

            forceCleanupAllSessions: () => {
                set((state) => {
                    console.log('Force cleaning up all sessions');
                    return {
                        activeSessions: [],
                        currentSessionId: null
                    };
                });
            },

            cleanupInvalidSessions: () => {
                set((state) => {
                    const validSessions = state.activeSessions.filter(session =>
                        session.isActive && session.livekitToken && session.livekitServerUrl
                    );

                    // If we have fewer valid sessions than active sessions, log the cleanup
                    if (validSessions.length < state.activeSessions.length) {
                        console.log('Cleaned up invalid sessions:', {
                            before: state.activeSessions.length,
                            after: validSessions.length,
                            removed: state.activeSessions.length - validSessions.length
                        });
                    }

                    return {
                        activeSessions: validSessions,
                        currentSessionId: state.currentSessionId && validSessions.some(s => s.sessionId === state.currentSessionId)
                            ? state.currentSessionId
                            : null
                    };
                });
            },

            isInCall: (conversationId?: number) => {
                const state = get();
                if (conversationId) {
                    return state.activeSessions.some(s =>
                        s.conversationId === conversationId && s.isActive && s.livekitToken && s.livekitServerUrl
                    );
                }
                return state.activeSessions.some(s => s.isActive && s.livekitToken && s.livekitServerUrl);
            }
        }),
        {
            name: 'video-call-storage',
            // Only persist these fields
            partialize: (state) => ({
                activeSessions: state.activeSessions.filter(s => s.isActive),
                currentSessionId: state.currentSessionId
            })
        }
    )
);
