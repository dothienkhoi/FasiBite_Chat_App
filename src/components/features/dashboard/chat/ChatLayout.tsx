"use client";

import { useState, useEffect } from 'react';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatMain } from './components/ChatMain';
import { ChatView, Group } from '@/types/chat';
import { useVideoCallStore } from '@/store/videoCallStore';

export function ChatLayout() {
    const [currentView, setCurrentView] = useState<ChatView>('conversations');
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [groups, setGroups] = useState<Group[]>([]);

    // Clean up video call sessions on mount and periodically
    useEffect(() => {
        const cleanupSessions = () => {
            const { cleanupInvalidSessions } = useVideoCallStore.getState();
            cleanupInvalidSessions();
        };

        // Run cleanup after a short delay to ensure store is properly initialized
        const timeoutId = setTimeout(cleanupSessions, 500);

        // Set up periodic cleanup every 30 seconds
        const intervalId = setInterval(cleanupSessions, 30000);

        return () => {
            clearTimeout(timeoutId);
            clearInterval(intervalId);
        };
    }, []);

    // Handle page visibility change (when user switches tabs or minimizes browser)
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Page is hidden, cleanup sessions
                const { cleanupInvalidSessions } = useVideoCallStore.getState();
                cleanupInvalidSessions();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    // Handle beforeunload (when user closes tab or refreshes)
    useEffect(() => {
        const handleBeforeUnload = () => {
            // Force cleanup all sessions when user leaves the page
            const { forceCleanupAllSessions } = useVideoCallStore.getState();
            forceCleanupAllSessions();
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    // Handle conversation change
    useEffect(() => {
        // Clean up invalid sessions when conversation changes
        const { cleanupInvalidSessions } = useVideoCallStore.getState();
        cleanupInvalidSessions();
    }, [selectedConversationId]);

    // Handle component mount
    useEffect(() => {
        // Force cleanup all sessions on mount
        const { forceCleanupAllSessions } = useVideoCallStore.getState();
        forceCleanupAllSessions();
    }, []);

    // Handle component unmount
    useEffect(() => {
        return () => {
            // Force cleanup all sessions on unmount
            const { forceCleanupAllSessions } = useVideoCallStore.getState();
            forceCleanupAllSessions();
        };
    }, []);



    return (
        <div className="flex h-full w-full bg-white dark:bg-gray-900 overflow-hidden">
            {/* Sidebar - Hidden on mobile when conversation is selected */}
            <div className={`${selectedConversationId
                ? 'hidden lg:block'
                : 'block'
                } w-full lg:w-80 lg:min-w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0`}>
                <ChatSidebar
                    currentView={currentView}
                    onViewChange={setCurrentView}
                    selectedConversationId={selectedConversationId}
                    onConversationSelect={setSelectedConversationId}
                    onGroupsUpdate={setGroups}
                    groups={groups}
                />
            </div>

            {/* Main Content */}
            <div className={`${selectedConversationId
                ? 'block'
                : 'hidden lg:block'
                } flex-1 flex flex-col min-w-0 h-full`}>
                <ChatMain
                    currentView={currentView}
                    selectedConversationId={selectedConversationId}
                    onBackToConversations={() => setSelectedConversationId(null)}
                    groups={groups}
                />
            </div>
        </div>
    );
}
