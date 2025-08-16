"use client";

import { useState } from "react";
import { usePostData } from "./hooks/usePostData";
import { PostFilters, FilterSettings } from "./components/PostFilters";
import { CreatePostDialog } from "./components/CreatePostDialog";
import { PostCardNew } from "./components/PostCardNew";
import type { Post } from "./hooks/usePostData";





export function PostFeed() {
    // Filter state
    const [filters, setFilters] = useState<FilterSettings>({
        showImages: true,
        showVideos: true,
        showTextOnly: true,
        dateRange: 'all',
        authorFilter: '',
        tagFilter: '',
    });

    // Use custom hooks for data management
    const {
        sortedPosts,
        sortBy,
        setSortBy,
        createPost,
        updatePost,
        likePost,
        deletePost,
        addComment,
        likeComment,
        deleteComment,
        getPostComments
    } = usePostData();

    // Filter posts based on current filter settings
    const filteredPosts = sortedPosts.filter((post: Post) => {
        // Content type filtering
        const hasImages = post.images && post.images.length > 0;
        const hasVideos = post.videos && post.videos.length > 0;
        const hasFiles = post.files && post.files.length > 0;
        const isTextOnly = !hasImages && !hasVideos && !hasFiles;

        // Apply content type filters
        if (!filters.showImages && hasImages) return false;
        if (!filters.showVideos && hasVideos) return false;
        if (!filters.showTextOnly && isTextOnly) return false;

        // Date range filtering
        if (filters.dateRange !== 'all') {
            const now = Date.now();
            const postTime = post.createdAt;
            const timeDiff = now - postTime;

            switch (filters.dateRange) {
                case 'today':
                    if (timeDiff > 24 * 60 * 60 * 1000) return false; // More than 1 day
                    break;
                case 'week':
                    if (timeDiff > 7 * 24 * 60 * 60 * 1000) return false; // More than 1 week
                    break;
                case 'month':
                    if (timeDiff > 30 * 24 * 60 * 60 * 1000) return false; // More than 1 month
                    break;
            }
        }

        // Author search filtering
        if (filters.authorFilter) {
            if (!post.author.name.toLowerCase().includes(filters.authorFilter.toLowerCase())) {
                return false;
            }
        }

        // Tag/hashtag search filtering
        if (filters.tagFilter) {
            if (!post.content.toLowerCase().includes(filters.tagFilter.toLowerCase())) {
                return false;
            }
        }

        return true;
    });

    return (
        <div className="w-full space-y-8 lg:space-y-10">
            {/* Fun Social Media Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-3xl shadow-2xl transform-gpu min-h-[250px]">
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-20 translate-x-20 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl translate-y-12 -translate-x-12 animate-pulse"></div>

                <div className="relative z-10 p-8 lg:p-12">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-3xl mb-4 shadow-xl">
                            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 9.74s9-4.19 9-9.74V7l-10-5z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                            Bảng tin của tôi 📱
                        </h1>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto mb-6">
                            Chia sẻ những khoảnh khắc đẹp và kết nối với bạn bè
                        </p>

                        {/* Fun Stats */}
                        <div className="flex justify-center gap-6 mb-8">
                            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center shadow-lg">
                                <p className="text-2xl font-bold text-white">{filteredPosts.length}</p>
                                <p className="text-sm text-white/80">📝 Bài viết</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center shadow-lg">
                                <p className="text-2xl font-bold text-white">0</p>
                                <p className="text-sm text-white/80">❤️ Yêu thích</p>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center shadow-lg">
                                <p className="text-2xl font-bold text-white">0</p>
                                <p className="text-sm text-white/80">💬 Bình luận</p>
                            </div>
                        </div>

                        {/* Create Post Button */}
                        <div className="flex justify-center">
                            <CreatePostDialog
                                onCreatePost={createPost}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Fun Filters Section */}
            <div className="bg-gradient-to-r from-white/80 via-pink-50/80 to-white/80 dark:from-slate-800/80 dark:via-slate-700/80 dark:to-slate-800/80 backdrop-blur-lg rounded-3xl border border-pink-200/30 dark:border-slate-600/30 shadow-xl">
                <div className="p-8">
                    <div className="text-center mb-6">
                        <div className="inline-flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white">🎯 Tùy chỉnh bảng tin</h2>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300">
                            Lọc và sắp xếp bài viết theo ý thích của bạn
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <PostFilters
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            filters={filters}
                            onFiltersChange={setFilters}
                        />
                    </div>
                </div>
            </div>

            {/* Fun Posts Feed */}
            <div className="space-y-8 lg:space-y-10">
                {filteredPosts.length === 0 ? (
                    <div className="text-center py-16 bg-gradient-to-br from-white/60 via-pink-50/60 to-purple-50/60 dark:from-slate-800/60 dark:via-slate-700/60 dark:to-slate-800/60 backdrop-blur-sm rounded-3xl border border-pink-200/30 dark:border-slate-600/30 shadow-xl">
                        <div className="w-24 h-24 bg-gradient-to-r from-pink-200 to-purple-200 dark:from-pink-800 dark:to-purple-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                            {sortedPosts.length === 0 ? (
                                <svg className="w-12 h-12 text-pink-600 dark:text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                                </svg>
                            ) : (
                                <svg className="w-12 h-12 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            )}
                        </div>
                        <h3 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
                            {sortedPosts.length === 0 ? "Chưa có bài viết nào 📝" : "Không tìm thấy bài viết 🔍"}
                        </h3>
                        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
                            {sortedPosts.length === 0
                                ? "Hãy là người đầu tiên chia sẻ khoảnh khắc đẹp với cộng đồng!"
                                : "Thử thay đổi bộ lọc để khám phá thêm nhiều bài viết thú vị."
                            }
                        </p>
                        {sortedPosts.length === 0 && (
                            <div className="flex justify-center">
                                <CreatePostDialog
                                    onCreatePost={createPost}
                                />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                                🌟 Bài viết mới nhất
                            </h2>
                            <p className="text-gray-600 dark:text-gray-300">
                                Khám phá những chia sẻ thú vị từ cộng đồng
                            </p>
                        </div>
                        {filteredPosts.map((post, index) => (
                            <div
                                key={post.id}
                                className="transform hover:scale-[1.02] transition-all duration-500 hover:shadow-2xl"
                                style={{
                                    animationDelay: `${index * 100}ms`,
                                    animationFillMode: 'both'
                                }}
                            >
                                <PostCardNew
                                    post={post}
                                    onLike={likePost}
                                    onDelete={deletePost}
                                    onUpdate={updatePost}
                                    comments={getPostComments(post.id)}
                                    onAddComment={addComment}
                                    onLikeComment={likeComment}
                                    onDeleteComment={deleteComment}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>



        </div>
    );
}