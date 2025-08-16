"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Play,
    Pause,
    Volume2,
    VolumeX,
    Maximize2,
    Download,
    MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PostNotifications } from "./NotificationCenter";

interface VideoPlayerProps {
    src: string;
    poster?: string;
    title?: string;
    className?: string;
}

export function VideoPlayer({ src, poster, title, className }: VideoPlayerProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const videoRef = useRef<HTMLVideoElement>(null);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const downloadVideo = () => {
        try {
            const link = document.createElement('a');
            link.href = src;
            link.download = title || 'video';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            PostNotifications.mediaDownloaded('video', title);
        } catch (error) {
            PostNotifications.mediaDownloadError();
        }
    };

    return (
        <>
            <div className={cn("relative group bg-black rounded-lg overflow-hidden aspect-video", className)}>
                <video
                    ref={videoRef}
                    src={src}
                    poster={poster}
                    className="w-full h-full object-cover"
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onClick={togglePlay}
                    preload="metadata"
                    playsInline
                />

                {/* Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {/* Center Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Button
                            variant="secondary"
                            size="icon"
                            onClick={togglePlay}
                            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white border-none h-16 w-16"
                        >
                            {isPlaying ? (
                                <Pause className="h-8 w-8" />
                            ) : (
                                <Play className="h-8 w-8" />
                            )}
                        </Button>
                    </div>

                    {/* Bottom Controls */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                        {/* Progress Bar */}
                        <div className="mb-2">
                            <input
                                type="range"
                                min="0"
                                max={duration}
                                value={currentTime}
                                onChange={handleSeek}
                                className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                            />
                        </div>

                        {/* Control Buttons */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={togglePlay}
                                    className="text-white hover:bg-white/20 h-8 w-8"
                                >
                                    {isPlaying ? (
                                        <Pause className="h-4 w-4" />
                                    ) : (
                                        <Play className="h-4 w-4" />
                                    )}
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={toggleMute}
                                    className="text-white hover:bg-white/20 h-8 w-8"
                                >
                                    {isMuted ? (
                                        <VolumeX className="h-4 w-4" />
                                    ) : (
                                        <Volume2 className="h-4 w-4" />
                                    )}
                                </Button>

                                <span className="text-white text-sm font-mono">
                                    {formatTime(currentTime)} / {formatTime(duration)}
                                </span>
                            </div>

                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={downloadVideo}
                                    className="text-white hover:bg-white/20 h-8 w-8"
                                    title="Tải xuống"
                                >
                                    <Download className="h-4 w-4" />
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={toggleFullscreen}
                                    className="text-white hover:bg-white/20 h-8 w-8"
                                    title="Xem toàn màn hình"
                                >
                                    <Maximize2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Video Title */}
                {title && (
                    <div className="absolute top-2 left-2 right-2">
                        <div className="bg-black/50 backdrop-blur-sm rounded px-2 py-1 text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            {title}
                        </div>
                    </div>
                )}
            </div>

            {/* Fullscreen Dialog */}
            <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
                <DialogContent className="max-w-full max-h-full w-screen h-screen p-0 bg-black border-none">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Video Player - {title}</DialogTitle>
                    </DialogHeader>

                    <div className="relative w-full h-full flex items-center justify-center">
                        <video
                            src={src}
                            poster={poster}
                            controls
                            autoPlay={isPlaying}
                            muted={isMuted}
                            className="max-w-full max-h-full object-contain"
                        />

                        {/* Close Button */}
                        <Button
                            variant="secondary"
                            size="icon"
                            onClick={() => setIsFullscreen(false)}
                            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white border-none z-10"
                        >
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </Button>

                        {/* Video Title in Fullscreen */}
                        {title && (
                            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded px-3 py-2 text-white text-lg font-medium">
                                {title}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <style jsx>{`
                .slider::-webkit-slider-thumb {
                    appearance: none;
                    height: 16px;
                    width: 16px;
                    border-radius: 50%;
                    background: #ffffff;
                    cursor: pointer;
                    border: 2px solid #8b5cf6;
                }
                
                .slider::-moz-range-thumb {
                    height: 16px;
                    width: 16px;
                    border-radius: 50%;
                    background: #ffffff;
                    cursor: pointer;
                    border: 2px solid #8b5cf6;
                }
            `}</style>
        </>
    );
}