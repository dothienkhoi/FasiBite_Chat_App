"use client";

import { PostFeed } from "@/components/features/dashboard/pos/PostFeed";

export default function PostsPage() {
    return (
        <div className="w-full max-w-none lg:max-w-4xl xl:max-w-5xl mx-auto space-y-6 lg:space-y-8">
            <PostFeed />
        </div>
    );
}


