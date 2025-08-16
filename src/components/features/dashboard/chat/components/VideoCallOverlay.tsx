"use client";

import { useEffect } from 'react';
import { VideoCallRoom } from './VideoCallRoom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VideoCallOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    token: string;
    serverUrl: string;
    roomName: string;
    onLeave: () => void;
    onError: (error: string) => void;
}

export function VideoCallOverlay({
    isOpen,
    onClose,
    token,
    serverUrl,
    roomName,
    onLeave,
    onError
}: VideoCallOverlayProps) {
    // Prevent body scroll when overlay is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            // Hide sidebar and other elements
            const sidebar = document.querySelector('[data-sidebar]');
            if (sidebar) {
                (sidebar as HTMLElement).style.display = 'none';
            }
        } else {
            document.body.style.overflow = 'unset';
            // Show sidebar again
            const sidebar = document.querySelector('[data-sidebar]');
            if (sidebar) {
                (sidebar as HTMLElement).style.display = '';
            }
        }

        return () => {
            document.body.style.overflow = 'unset';
            // Ensure sidebar is shown when component unmounts
            const sidebar = document.querySelector('[data-sidebar]');
            if (sidebar) {
                (sidebar as HTMLElement).style.display = '';
            }
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] bg-black" style={{ width: '100vw', height: '100vh', left: 0, top: 0 }}>
            {/* Close button */}
            <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                    console.log('Video call overlay closed');
                    onLeave(); // Call onLeave instead of onClose to ensure proper cleanup
                    onClose();
                }}
                className="absolute top-4 right-4 z-50 text-white hover:bg-white/10"
            >
                <X className="w-6 h-6" />
            </Button>

            {/* Video Call Room */}
            <VideoCallRoom
                token={token}
                serverUrl={serverUrl}
                roomName={roomName}
                onLeave={() => {
                    console.log('Video call room left');
                    onLeave();
                    onClose(); // Also close the overlay when leaving
                }}
                onError={(error) => {
                    console.error('Video call room error:', error);
                    onError(error);
                    onClose(); // Close overlay on error
                }}
            />
        </div>
    );
}
