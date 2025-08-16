"use client";

import { useState, useEffect, useCallback } from "react";
import { PostNotifications } from "../components/NotificationCenter";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";

import type { Comment, CreateCommentData } from "@/types/comment.types";

// Time formatting utilities
const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;

    // For older posts, show actual date
    const date = new Date(timestamp);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Group data types
export interface Group {
    id: number;
    name: string;
    description: string;
    memberCount: number;
    isJoined: boolean;
}

// Available groups for posting
export const availableGroups: Group[] = [
    {
        id: 1,
        name: "Bảng tin chung",
        description: "Thông báo và chia sẻ cho tất cả thành viên",
        memberCount: 120,
        isJoined: true
    },
    {
        id: 2,
        name: "Nhóm phát triển",
        description: "Thảo luận về dự án và kỹ thuật",
        memberCount: 35,
        isJoined: true
    },
    {
        id: 3,
        name: "Nhóm marketing",
        description: "Chiến lược marketing và quảng bá",
        memberCount: 28,
        isJoined: true
    },
    {
        id: 4,
        name: "Nhóm hỗ trợ",
        description: "Hỗ trợ khách hàng và giải đáp thắc mắc",
        memberCount: 45,
        isJoined: true
    },
    {
        id: 5,
        name: "Nhóm sự kiện",
        description: "Tổ chức và thông báo các sự kiện",
        memberCount: 67,
        isJoined: true
    }
];

// Post data types
export interface Post {
    id: number;
    author: { id: number; name: string; role: string; avatar: string };
    group: string;
    content: string;
    images: string[];
    videos: Array<{ name: string; size: string; type: string; url: string; thumbnail?: string }>;
    files: Array<{ name: string; size: string; type: string }>;
    likes: number;
    comments: number;
    shares: number;
    isLiked: boolean;
    isBookmarked: boolean;
    isMine: boolean;
    createdAt: number; // Changed to timestamp
}

// Empty initial posts - will be populated when users create posts
const initialPosts: Post[] = [];

export function usePostData() {
    const { user } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const [feedPosts, setFeedPosts] = useState<Post[]>(initialPosts);
    const [comments, setComments] = useState<Record<number, Comment[]>>({});
    const [sortBy, setSortBy] = useState("latest"); // latest, popular, trending
    const [, forceUpdate] = useState({}); // For forcing re-renders to update time

    // Load data functions

    const loadPosts = async () => {
        try {
            // TODO: Replace with real API call  
            // const response = await fetch('/api/posts');
            // const postsData = await response.json();
            // setFeedPosts(postsData);
            console.log('Loading posts from API...');
        } catch (error) {
            console.error('Error loading posts:', error);
        }
    };

    // Initialize data on component mount
    useEffect(() => {
        loadPosts();
    }, []);

    // Update timestamps every minute
    useEffect(() => {
        const interval = setInterval(() => {
            forceUpdate({}); // Force re-render to update relative times
        }, 60000); // Update every minute

        return () => clearInterval(interval);
    }, []);

    // Post creation function
    const createPost = async (postData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string, thumbnail?: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => {
        try {
            // TODO: Replace with real API call
            // const response = await fetch('/api/posts', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(postData)
            // });
            // const newPost = await response.json();

            // Find selected group
            const selectedGroup = availableGroups.find(g => g.id === postData.groupId);
            const groupName = selectedGroup ? selectedGroup.name : "Bảng tin chung";

            // Temporary local creation
            const timestamp = Date.now();
            const newPost: Post = {
                id: timestamp,
                author: {
                    id: user?.id ? parseInt(user.id) : 999,
                    name: user?.fullName || "Bạn",
                    role: "User",
                    avatar: user?.avatarUrl || (user?.firstName?.charAt(0) || "B") + (user?.lastName?.charAt(0) || "")
                },
                group: groupName,
                content: postData.content,
                images: postData.images,
                videos: postData.videos,
                files: postData.files,
                likes: 0,
                comments: 0,
                shares: 0,
                isLiked: false,
                isBookmarked: false,
                isMine: true,
                createdAt: timestamp
            };

            setFeedPosts(prev => [newPost, ...prev]);
            const hasMedia = postData.images.length > 0 || postData.videos.length > 0 || postData.files.length > 0;

            // Add to global notification store
            addNotification({
                title: "Bài viết đã được đăng! 📢",
                message: `Bài viết của bạn đã được thông báo${groupName !== "Bảng tin chung" ? ` đến nhóm "${groupName}"` : ""} ${hasMedia ? "với ảnh/video" : ""}`.trim(),
                type: "success",
                icon: "📝",
                avatar: user?.avatar || undefined,
                group: groupName,
                action: {
                    label: "Xem bài viết",
                    onClick: () => {
                        // TODO: Navigate to post detail
                        console.log('Navigate to post:', newPost.id);
                    }
                }
            });





            PostNotifications.postCreated(hasMedia, groupName);
        } catch (error) {
            console.error('Error creating post:', error);
            PostNotifications.postCreateError();
            throw error;
        }
    };

    // Post interaction functions
    const likePost = async (postId: number) => {
        try {
            // TODO: API call
            // await fetch(`/api/posts/${postId}/like`, { method: 'POST' });

            setFeedPosts(prevPosts =>
                prevPosts.map(post => {
                    if (post.id === postId) {
                        const newLikeStatus = !post.isLiked;
                        // Like/unlike action - no notification
                        return {
                            ...post,
                            isLiked: newLikeStatus,
                            likes: newLikeStatus ? post.likes + 1 : post.likes - 1
                        };
                    }
                    return post;
                })
            );
        } catch (error) {
            console.error('Error liking post:', error);
            // Error liking post - no notification
        }
    };



    const deletePost = async (postId: number) => {
        try {
            const postToDelete = feedPosts.find(post => post.id === postId);
            if (!postToDelete?.isMine) {
                // Cannot delete other's post - no notification
                return;
            }

            // TODO: API call
            // await fetch(`/api/posts/${postId}`, { method: 'DELETE' });

            setFeedPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
            // Post deleted successfully - no notification
        } catch (error) {
            console.error('Error deleting post:', error);
            // Error deleting post - no notification
        }
    };

    // Update post function
    const updatePost = async (postId: number, updatedData: {
        content: string;
        groupId: number;
        images: string[];
        videos: Array<{ name: string, type: string, size: string, url: string }>;
        files: Array<{ name: string, type: string, size: string }>;
    }) => {
        try {
            // TODO: API call
            // await fetch(`/api/posts/${postId}`, {
            //     method: 'PUT',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(updatedData)
            // });

            // Find selected group
            const selectedGroup = availableGroups.find(g => g.id === updatedData.groupId);
            const groupName = selectedGroup ? selectedGroup.name : "Bảng tin chung";

            setFeedPosts(prevPosts =>
                prevPosts.map(post => {
                    if (post.id === postId) {
                        return {
                            ...post,
                            content: updatedData.content,
                            group: groupName,
                            images: updatedData.images,
                            videos: updatedData.videos,
                            files: updatedData.files
                        };
                    }
                    return post;
                })
            );

            // Add to global notification store
            addNotification({
                title: "Bài viết đã được cập nhật! ✏️",
                message: `Những thay đổi của bạn đã được lưu${groupName !== "Bảng tin chung" ? ` trong nhóm "${groupName}"` : ""}`,
                type: "success",
                icon: "🔄",
                avatar: user?.avatar || undefined,
                group: groupName,
            });

            PostNotifications.postUpdated(groupName);
        } catch (error) {
            console.error('Error updating post:', error);
            PostNotifications.postUpdateError();
            throw error;
        }
    };

    // Clear all data function
    const clearAllData = useCallback(() => {
        setFeedPosts([]);
        setComments({});
        console.log('All post data cleared');
    }, []);

    // Utility functions
    const sortedPosts = [...feedPosts].sort((a, b) => {
        switch (sortBy) {
            case "popular":
                return b.likes - a.likes;
            case "trending":
                return (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares);
            default: // latest
                // For now, use simple string comparison since createdAt is string
                return b.id - a.id; // Newer posts have higher IDs
        }
    });

    // Comment functions
    const addComment = async (data: CreateCommentData) => {
        try {
            // TODO: Replace with real API call
            // const response = await fetch('/api/comments', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(data)
            // });
            // const newComment = await response.json();

            // Temporary local creation
            const newComment: Comment = {
                id: Date.now(),
                postId: data.postId,
                author: {
                    id: user?.id ? parseInt(user.id) : 999,
                    name: user?.fullName || "Bạn",
                    role: "User",
                    avatar: user?.avatar || (user?.firstName?.charAt(0) || "B") + (user?.lastName?.charAt(0) || "")
                },
                content: data.content,
                createdAt: "Vừa xong",
                likes: 0,
                isLiked: false,
                isMine: true,
                replies: []
            };

            setComments(prev => {
                const postComments = prev[data.postId] || [];

                // If this is a reply to a parent comment
                if (data.parentId) {
                    const updatedComments = postComments.map(comment => {
                        if (comment.id === data.parentId) {
                            return {
                                ...comment,
                                replies: [...(comment.replies || []), newComment]
                            };
                        }
                        return comment;
                    });

                    return {
                        ...prev,
                        [data.postId]: updatedComments
                    };
                } else {
                    // This is a top-level comment
                    return {
                        ...prev,
                        [data.postId]: [...postComments, newComment]
                    };
                }
            });

            // Update post comment count
            setFeedPosts(prevPosts =>
                prevPosts.map(post =>
                    post.id === data.postId
                        ? { ...post, comments: post.comments + 1 }
                        : post
                )
            );

            // Add to global notification store
            const isReply = !!data.parentId;
            addNotification({
                title: isReply ? "Phản hồi đã được thêm! 💬" : "Bình luận đã được thêm! 💬",
                message: isReply ? "Phản hồi của bạn đã được đăng thành công" : "Bình luận của bạn đã được đăng thành công",
                type: "success",
                icon: "💭",
                avatar: user?.avatar || undefined,
            });
        } catch (error) {
            console.error('Error adding comment:', error);
            // Error adding comment - no notification
            throw error;
        }
    };

    const likeComment = async (commentId: number) => {
        try {
            // TODO: API call
            // await fetch(`/api/comments/${commentId}/like`, { method: 'POST' });

            setComments(prev => {
                const newComments = { ...prev };
                Object.keys(newComments).forEach(postId => {
                    newComments[Number(postId)] = newComments[Number(postId)].map(comment => {
                        // Check if this is the comment to like
                        if (comment.id === commentId) {
                            const newLikeStatus = !comment.isLiked;
                            return {
                                ...comment,
                                isLiked: newLikeStatus,
                                likes: newLikeStatus ? comment.likes + 1 : comment.likes - 1
                            };
                        }

                        // Check if the comment to like is in the replies
                        if (comment.replies && comment.replies.length > 0) {
                            const updatedReplies = comment.replies.map(reply => {
                                if (reply.id === commentId) {
                                    const newLikeStatus = !reply.isLiked;
                                    return {
                                        ...reply,
                                        isLiked: newLikeStatus,
                                        likes: newLikeStatus ? reply.likes + 1 : reply.likes - 1
                                    };
                                }
                                return reply;
                            });

                            return {
                                ...comment,
                                replies: updatedReplies
                            };
                        }

                        return comment;
                    });
                });
                return newComments;
            });
        } catch (error) {
            console.error('Error liking comment:', error);
            // Error liking comment - no notification
        }
    };

    const deleteComment = async (commentId: number) => {
        try {
            // TODO: API call
            // await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });

            let postIdToUpdate: number | null = null;

            setComments(prev => {
                const newComments = { ...prev };
                Object.keys(newComments).forEach(postId => {
                    const postComments = newComments[Number(postId)];
                    let commentDeleted = false;

                    // First check if it's a top-level comment
                    const originalLength = postComments.length;
                    const filteredComments = postComments.filter(comment => comment.id !== commentId);

                    if (filteredComments.length < originalLength) {
                        commentDeleted = true;
                        newComments[Number(postId)] = filteredComments;
                    } else {
                        // Check if it's a reply within comments
                        newComments[Number(postId)] = postComments.map(comment => {
                            if (comment.replies && comment.replies.length > 0) {
                                const originalRepliesLength = comment.replies.length;
                                const filteredReplies = comment.replies.filter(reply => reply.id !== commentId);

                                if (filteredReplies.length < originalRepliesLength) {
                                    commentDeleted = true;
                                    return {
                                        ...comment,
                                        replies: filteredReplies
                                    };
                                }
                            }
                            return comment;
                        });
                    }

                    if (commentDeleted) {
                        postIdToUpdate = Number(postId);
                    }
                });
                return newComments;
            });

            // Update post comment count
            if (postIdToUpdate) {
                setFeedPosts(prevPosts =>
                    prevPosts.map(post =>
                        post.id === postIdToUpdate
                            ? { ...post, comments: Math.max(0, post.comments - 1) }
                            : post
                    )
                );
            }

            // Comment deleted successfully - no notification
        } catch (error) {
            console.error('Error deleting comment:', error);
            // Error deleting comment - no notification
        }
    };

    const getPostComments = (postId: number): Comment[] => {
        return comments[postId] || [];
    };

    return {
        // State
        feedPosts,
        sortBy,
        sortedPosts,

        // Setters
        setSortBy,

        // Actions
        createPost,
        updatePost,
        likePost,
        deletePost,
        loadPosts,
        clearAllData,

        // Comment actions
        addComment,
        likeComment,
        deleteComment,
        getPostComments,

        // Utility functions
        formatTimeAgo: (timestamp: number) => formatTimeAgo(timestamp)
    };
}
// Export formatTimeAgo for external use
export { formatTimeAgo };

