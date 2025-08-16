"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

interface UserAvatarProps {
    src?: string;
    alt?: string;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
    fallbackName?: string;
}

const sizeClasses = {
    sm: "h-8 w-8 text-sm",
    md: "h-10 w-10 text-base",
    lg: "h-12 w-12 text-lg",
    xl: "h-16 w-16 text-xl"
};

export function UserAvatar({
    src,
    alt,
    size = "md",
    className,
    fallbackName
}: UserAvatarProps) {
    const { user } = useAuthStore();
    const [imageError, setImageError] = useState(false);
    const [forceRender, setForceRender] = useState(0);

    // Force re-render when user data changes
    useEffect(() => {
        setForceRender(prev => prev + 1);
    }, [user?.firstName, user?.lastName, user?.fullName]);

    // Use provided src or fallback to user avatar
    const avatarSrc = src || user?.avatarUrl;
    const displayName = fallbackName ||
        (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` :
            user?.fullName || user?.firstName || "User");
    const altText = alt || `${displayName} avatar`;

    // Get initials for fallback
    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map(word => word.charAt(0))
            .join("")
            .substring(0, 2)
            .toUpperCase();
    };

    // Show image if available and no error
    if (avatarSrc && !imageError) {
        return (
            <img
                src={avatarSrc}
                alt={altText}
                className={cn(
                    "rounded-full object-cover border-2 border-gray-200 dark:border-gray-600",
                    sizeClasses[size],
                    className
                )}
                onError={() => setImageError(true)}
            />
        );
    }

    // Show initials fallback
    return (
        <div
            className={cn(
                "rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-semibold border-2 border-gray-200 dark:border-gray-600",
                sizeClasses[size],
                className
            )}
        >
            {getInitials(displayName)}
        </div>
    );
}