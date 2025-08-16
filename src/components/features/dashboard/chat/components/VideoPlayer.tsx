"use client";

import { useEffect, useRef } from 'react';

interface VideoPlayerProps {
    stream: MediaStream | null;
    isMuted?: boolean;
    isVideoEnabled?: boolean;
    className?: string;
}

export function VideoPlayer({ stream, isMuted = false, isVideoEnabled = true, className = "" }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;

            // Ensure video plays
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log('Video play failed:', error);
                });
            }
        }
    }, [stream]);

    if (!isVideoEnabled) {
        return (
            <div className={`bg-gray-800 rounded-lg flex items-center justify-center ${className}`}>
                <div className="text-center text-gray-400">
                    <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-2">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <p className="text-sm">Camera đã tắt</p>
                </div>
            </div>
        );
    }

    return (
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isMuted}
            className={`w-full h-full object-cover rounded-lg ${className}`}
        />
    );
}
