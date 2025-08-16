// types/comment.types.ts

export interface Comment {
    id: number;
    content: string;
    authorId: string;
    authorName: string;
    authorAvatar?: string;
    postId: number;
    createdAt: number;
    updatedAt?: number;
    isLiked: boolean;
    likeCount: number;
    parentCommentId?: number;
    replies?: Comment[];
    isDeleted?: boolean;
    // Additional fields for UI compatibility
    likes: number;
    isMine: boolean;
    author: {
        id: string;
        name: string;
        avatar: string | null;
        role: string;
    };
}

export interface CreateCommentData {
    postId: number;
    content: string;
    parentCommentId?: number;
    parentId?: number; // Alternative name for compatibility
}

export interface UpdateCommentData {
    id: number;
    content: string;
}

export interface CommentFilters {
    sortBy: 'newest' | 'oldest' | 'mostLiked';
    showReplies: boolean;
}

export interface CommentStats {
    totalComments: number;
    totalReplies: number;
    totalLikes: number;
}


