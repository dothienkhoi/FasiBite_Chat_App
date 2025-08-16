"use client";

import { useState, useRef, useEffect } from "react";
import { VideoPlayer } from "./VideoPlayer";
import { Play, Video } from "lucide-react";

interface LazyVideoPlayerProps {
    src: string;
    poster?: string;
    title?: string;
    className?: string;
}

export function LazyVideoPlayer({ src, poster, title, className }: LazyVideoPlayerProps) {
    const [shouldLoad, setShouldLoad] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                }
            },
            {
                threshold: 0.1,
                rootMargin: '50px'
            }
        );

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => observer.disconnect();
    }, []);

    const handleLoadVideo = () => {
        setShouldLoad(true);
    };

    if (!isInView) {
        return (
            <div
                ref={containerRef}
                className={`aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center ${className}`}
            >
                <div className="text-center text-gray-500">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-2">
                        <Video className="h-6 w-6" />
                    </div>
                    <p className="text-sm">Video đang tải...</p>
                </div>
            </div>
        );
    }

    if (!shouldLoad) {
        return (
            <div
                ref={containerRef}
                className={`aspect-video bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden relative cursor-pointer group ${className}`}
                onClick={handleLoadVideo}
            >
                {poster && (
                    <img
                        src={poster}
                        alt={title}
                        className="w-full h-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/30 transition-colors">
                    <div className="text-center text-white">
                        <div className="w-16 h-16 bg-blue-600/80 rounded-full flex items-center justify-center mb-2 backdrop-blur-sm group-hover:bg-blue-700/80 transition-colors">
                            <Video className="h-8 w-8" />
                        </div>
                        <p className="text-sm font-medium drop-shadow-lg">{title || 'Nhấn để phát video'}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <VideoPlayer
            src={src}
            poster={poster}
            title={title}
            className={className}
        />
    );
}




