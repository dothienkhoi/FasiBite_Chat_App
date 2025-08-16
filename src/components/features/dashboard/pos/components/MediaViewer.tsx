"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { VideoPlayer } from "./VideoPlayer";
import { PostNotifications } from "./NotificationCenter";

interface MediaItem {
    type: 'image' | 'video';
    url: string;
    title: string;
    video?: { name: string; type: string; size: string; url: string };
}

interface MediaViewerProps {
    isOpen: boolean;
    onClose: () => void;
    mediaItems: MediaItem[];
    initialIndex: number;
}

export function MediaViewer({
    isOpen,
    onClose,
    mediaItems,
    initialIndex
}: MediaViewerProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    // Sync currentIndex với initialIndex khi dialog mở
    useEffect(() => {
        if (isOpen) {
            // Đảm bảo initialIndex không vượt quá bounds
            const validIndex = Math.max(0, Math.min(initialIndex, mediaItems.length - 1));
            setCurrentIndex(validIndex);
        }
    }, [isOpen, initialIndex, mediaItems.length]);

    const currentItem = mediaItems[currentIndex];
    const totalItems = mediaItems.length;

    const nextItem = () => {
        setCurrentIndex((prev) =>
            prev < totalItems - 1 ? prev + 1 : 0
        );
    };

    const prevItem = () => {
        setCurrentIndex((prev) =>
            prev > 0 ? prev - 1 : totalItems - 1
        );
    };

    const downloadItem = () => {
        try {
            const link = document.createElement('a');
            link.href = currentItem.url;
            link.download = currentItem.title || `${currentItem.type}-${currentIndex + 1}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            PostNotifications.mediaDownloaded(currentItem.type, currentItem.title);
        } catch (error) {
            PostNotifications.mediaDownloadError();
        }
    };

    if (!currentItem) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] p-0 bg-white dark:bg-slate-900 border-purple-200 dark:border-purple-800">
                <DialogHeader className="p-4 pb-2 pr-12 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-b border-purple-200 dark:border-purple-800">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="flex-1 text-purple-800 dark:text-purple-200 font-semibold">
                            {currentItem.type === 'image' ? 'Ảnh' : 'Video'} {currentIndex + 1} / {totalItems}
                        </DialogTitle>
                        <div className="flex items-center gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={downloadItem}
                                className="flex items-center gap-2 border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/50"
                            >
                                <Download className="h-4 w-4" />
                                Tải xuống
                            </Button>
                        </div>
                    </div>
                </DialogHeader>

                <div className="relative flex items-center justify-center bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 min-h-[400px]">
                    {/* Navigation Buttons */}
                    {totalItems > 1 && (
                        <>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="absolute left-4 z-10 bg-white/90 hover:bg-white text-purple-600 hover:text-purple-700 shadow-lg backdrop-blur-sm"
                                onClick={prevItem}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon"
                                className="absolute right-4 z-10 bg-white/90 hover:bg-white text-purple-600 hover:text-purple-700 shadow-lg backdrop-blur-sm"
                                onClick={nextItem}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </>
                    )}

                    {/* Main Content */}
                    {currentItem.type === 'image' ? (
                        <img
                            src={currentItem.url}
                            alt={currentItem.title}
                            className="max-w-full max-h-[70vh] object-contain"
                            onError={(e) => {
                                console.error('Image failed to load:', currentItem.url);
                                // Show fallback content
                                const imgElement = e.target as HTMLImageElement;
                                imgElement.style.display = 'none';
                                // Create error message
                                const errorDiv = document.createElement('div');
                                errorDiv.className = 'flex items-center justify-center h-64 bg-gray-100 dark:bg-gray-800 text-gray-500';
                                errorDiv.innerHTML = `<div class="text-center"><p>Không thể tải ảnh</p><p class="text-xs mt-1">${currentItem.title}</p></div>`;
                                imgElement.parentNode?.appendChild(errorDiv);
                            }}
                        />
                    ) : (
                        <div className="w-full max-w-4xl max-h-[70vh]">
                            <VideoPlayer
                                src={currentItem.url}
                                title={currentItem.title}
                                className="w-full h-full"
                            />
                        </div>
                    )}
                </div>

                {/* Thumbnails */}
                {totalItems > 1 && (
                    <div className="p-4 pt-2 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-t border-purple-200 dark:border-purple-800">
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {mediaItems.map((item, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "w-16 h-16 object-cover rounded-lg cursor-pointer flex-shrink-0 transition-all overflow-hidden border-2",
                                        currentIndex === index
                                            ? "ring-2 ring-purple-400 border-purple-500 opacity-100 scale-105"
                                            : "border-purple-200 dark:border-purple-700 opacity-60 hover:opacity-100 hover:scale-105"
                                    )}
                                    onClick={() => setCurrentIndex(index)}
                                >
                                    {item.type === 'image' ? (
                                        <img
                                            src={item.url}
                                            alt={item.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-purple-600 flex items-center justify-center">
                                            <div className="text-white text-xs">🎥</div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}