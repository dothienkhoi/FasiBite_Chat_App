"use client";

import { VideoPlayer } from "./VideoPlayer";

interface MediaItem {
    type: 'image' | 'video';
    url: string;
    id: string;
    title: string;
    video?: { name: string; type: string; size: string; url: string; thumbnail?: string };
}

interface MediaGridProps {
    mediaItems: MediaItem[];
    onImageClick: (index: number) => void;
    onViewAll?: (index: number) => void;
}

export function MediaGrid({ mediaItems, onImageClick, onViewAll }: MediaGridProps) {
    const totalCount = mediaItems.length;
    if (totalCount === 0) return null;

    // Chỉ hiển thị tối đa 4 items, phần còn lại hiển thị "+X"
    const displayItems = mediaItems.slice(0, 4);
    const remainingCount = totalCount - 4;

    // Layout cho 1 ảnh - tối ưu cho ảnh đơn
    if (totalCount === 1) {
        const item = displayItems[0];
        return (
            <div className="w-full">
                {item.type === 'image' ? (
                    <img
                        src={item.url}
                        alt={item.title}
                        className="w-full max-w-lg mx-auto h-auto max-h-96 object-cover rounded-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl shadow-md"
                        onClick={() => onImageClick(0)}
                        loading="lazy"
                    />
                ) : (
                    <div onClick={() => onImageClick(0)} className="cursor-pointer max-w-2xl mx-auto">
                        <VideoPlayer
                            src={item.url}
                            title={item.title}
                            poster={item.video?.thumbnail}
                            className="w-full h-full shadow-sm"
                        />
                    </div>
                )}
            </div>
        );
    }

    // Layout thông minh cho từng loại media
    const imageItems = mediaItems.filter(item => item.type === 'image');
    const videoItems = mediaItems.filter(item => item.type === 'video');
    const imageCount = imageItems.length;
    const videoCount = videoItems.length;



    // Layout cho 2 video - side by side
    if (totalCount === 2 && videoCount === 2) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-5xl mx-auto">
                {displayItems.map((item, index) => (
                    <div key={item.id} className="relative">
                        <div onClick={() => onImageClick(index)} className="cursor-pointer">
                            <VideoPlayer
                                src={item.url}
                                title={item.title}
                                poster={item.video?.thumbnail}
                                className="w-full shadow-lg rounded-xl overflow-hidden"
                            />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // Layout cho 3 video - đơn giản và ổn định
    if (totalCount === 3 && videoCount === 3) {
        return (
            <div className="max-w-4xl mx-auto space-y-3">
                {/* Video đầu tiên - full width */}
                <div className="relative">
                    <div onClick={() => onImageClick(0)} className="cursor-pointer">
                        <VideoPlayer
                            src={displayItems[0].url}
                            title={displayItems[0].title}
                            poster={displayItems[0].video?.thumbnail}
                            className="w-full h-64 sm:h-80 shadow-lg rounded-xl overflow-hidden"
                        />
                    </div>
                </div>

                {/* 2 video còn lại - ngang hàng */}
                <div className="grid grid-cols-2 gap-3">
                    {displayItems.slice(1, 3).map((item, index) => (
                        <div key={item.id} className="relative">
                            <div onClick={() => onImageClick(index + 1)} className="cursor-pointer">
                                <VideoPlayer
                                    src={item.url}
                                    title={item.title}
                                    poster={item.video?.thumbnail}
                                    className="w-full h-40 sm:h-48 shadow-lg rounded-xl overflow-hidden"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Layout đặc biệt cho 2 ảnh - responsive và đều nhau
    if (totalCount === 2 && imageCount === 2) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-4xl mx-auto">
                {displayItems.map((item, index) => (
                    <div key={item.id} className="relative aspect-square overflow-hidden rounded-xl">
                        <img
                            src={item.url}
                            alt={item.title}
                            className="w-full h-full object-cover cursor-pointer transition-all duration-300 hover:scale-105 shadow-md hover:shadow-xl"
                            onClick={() => onImageClick(index)}
                            loading="lazy"
                        />
                    </div>
                ))}
            </div>
        );
    }

    // Layout cho 3 ảnh - responsive layout
    if (totalCount === 3 && imageCount === 3) {
        return (
            <div className="max-w-4xl mx-auto space-y-3">
                {/* Ảnh đầu tiên - full width */}
                <div className="relative">
                    <img
                        src={displayItems[0].url}
                        alt={displayItems[0].title}
                        className="w-full h-64 sm:h-80 object-cover rounded-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-md hover:shadow-xl"
                        onClick={() => onImageClick(0)}
                        loading="lazy"
                    />
                </div>

                {/* 2 ảnh còn lại - ngang hàng */}
                <div className="grid grid-cols-2 gap-3">
                    {displayItems.slice(1, 3).map((item, index) => (
                        <div key={item.id} className="relative aspect-square overflow-hidden rounded-xl">
                            <img
                                src={item.url}
                                alt={item.title}
                                className="w-full h-full object-cover cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-md hover:shadow-xl"
                                onClick={() => onImageClick(index + 1)}
                                loading="lazy"
                            />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // Layout mặc định cho 4+ items hoặc mixed media - grid ổn định
    return (
        <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 gap-3">
                {displayItems.map((item, index) => (
                    <div key={item.id} className="relative overflow-hidden rounded-xl">
                        {item.type === 'image' ? (
                            <img
                                src={item.url}
                                alt={item.title}
                                className="w-full h-48 sm:h-56 object-cover cursor-pointer transition-all duration-300 hover:scale-[1.02] shadow-md hover:shadow-xl"
                                onClick={() => onImageClick(index)}
                                loading="lazy"
                            />
                        ) : (
                            <div onClick={() => onImageClick(index)} className="cursor-pointer">
                                <VideoPlayer
                                    src={item.url}
                                    title={item.title}
                                    poster={item.video?.thumbnail}
                                    className="w-full h-48 sm:h-56 shadow-lg rounded-xl overflow-hidden"
                                />
                            </div>
                        )}

                        {/* Overlay "+X" cho item cuối cùng nếu có items còn lại */}
                        {index === 3 && remainingCount > 0 && (
                            <div
                                className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl cursor-pointer group hover:bg-black/70 transition-all"
                                onClick={() => onViewAll ? onViewAll(3) : onImageClick(3)}
                            >
                                <div className="text-center text-white">
                                    <div className="text-2xl font-bold mb-1">+{remainingCount}</div>
                                    <div className="text-sm opacity-90">xem thêm</div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}