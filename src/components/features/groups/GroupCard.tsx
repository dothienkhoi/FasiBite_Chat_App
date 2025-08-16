"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Users, Clock, Tag, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface Group {
    id: string;
    name: string;
    description: string;
    avatar: string;
    memberCount: number;
    isJoined: boolean;
    category: string;
    lastActivity: string;
    tags: string[];
}

interface GroupCardProps {
    group: Group;
    viewMode: "grid" | "list";
    onJoinToggle: (groupId: string) => void;
}

export function GroupCard({ group, viewMode, onJoinToggle }: GroupCardProps) {
    const formatMemberCount = (count: number) => {
        if (count >= 1000000) {
            return `${(count / 1000000).toFixed(1)}M`;
        } else if (count >= 1000) {
            return `${(count / 1000).toFixed(1)}K`;
        }
        return count.toString();
    };

    if (viewMode === "list") {
        return (
            <Card className="hover:shadow-lg transition-all duration-300 border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <Avatar className="w-14 h-14 flex-shrink-0">
                            <AvatarImage src={group.avatar} alt={group.name} />
                            <AvatarFallback className="bg-gradient-to-br from-orange-400 to-red-500 text-white text-base font-semibold">
                                {group.name.charAt(0)}
                            </AvatarFallback>
                        </Avatar>

                        {/* Group Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-1.5">
                                <div>
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                                        {group.name}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                        {group.description}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-gray-400 hover:text-gray-600 h-8 w-8"
                                >
                                    <MoreVertical className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Tags */}
                            <div className="flex items-center gap-1.5 mb-2">
                                {group.tags.slice(0, 3).map((tag, index) => (
                                    <Badge
                                        key={index}
                                        variant="secondary"
                                        className="text-xs px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300"
                                    >
                                        {tag}
                                    </Badge>
                                ))}
                                {group.tags.length > 3 && (
                                    <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                                        +{group.tags.length - 3}
                                    </Badge>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                                <div className="flex items-center gap-1">
                                    <Users className="w-4 h-4" />
                                    <span>{formatMemberCount(group.memberCount)} thành viên</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    <span>{group.lastActivity}</span>
                                </div>
                                <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                                    {group.category}
                                </Badge>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex-shrink-0">
                            <Button
                                onClick={() => onJoinToggle(group.id)}
                                variant={group.isJoined ? "outline" : "default"}
                                className={cn(
                                    "min-w-[90px]",
                                    group.isJoined
                                        ? "border-orange-200 text-orange-600 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400 dark:hover:bg-orange-900/20"
                                        : "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white"
                                )}
                            >
                                {group.isJoined ? "Đã tham gia" : "Tham gia"}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Grid view
    return (
        <Card className="hover:shadow-lg transition-all duration-300 border-gray-200 dark:border-gray-700 group">
            <CardHeader className="p-0">
                {/* Cover Image */}
                <div className="relative h-28 bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 rounded-t-lg overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <div className="absolute top-2 right-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-gray-400 hover:text-gray-600 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-7 w-7"
                        >
                            <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                    <div className="absolute bottom-2 left-2">
                        <Badge variant="secondary" className="bg-white/90 dark:bg-gray-800/90 text-gray-700 dark:text-gray-300 text-xs px-1.5 py-0.5">
                            {group.category}
                        </Badge>
                    </div>
                </div>

                {/* Avatar */}
                <div className="relative -mt-7 mx-3">
                    <Avatar className="w-14 h-14 border-3 border-white dark:border-gray-800 shadow-lg">
                        <AvatarImage src={group.avatar} alt={group.name} />
                        <AvatarFallback className="bg-gradient-to-br from-orange-400 to-red-500 text-white text-base font-semibold">
                            {group.name.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </CardHeader>

            <CardContent className="pt-1 px-3">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-1 text-sm">
                    {group.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                    {group.description}
                </p>

                {/* Tags */}
                <div className="flex items-center gap-1 mb-2 flex-wrap">
                    {group.tags.slice(0, 2).map((tag, index) => (
                        <Badge
                            key={index}
                            variant="secondary"
                            className="text-xs px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300"
                        >
                            {tag}
                        </Badge>
                    ))}
                    {group.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                            +{group.tags.length - 2}
                        </Badge>
                    )}
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-3">
                    <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{formatMemberCount(group.memberCount)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{group.lastActivity}</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="px-3 pb-3">
                <Button
                    onClick={() => onJoinToggle(group.id)}
                    variant={group.isJoined ? "outline" : "default"}
                    className={cn(
                        "w-full",
                        group.isJoined
                            ? "border-orange-200 text-orange-600 hover:bg-orange-50 dark:border-orange-800 dark:text-orange-400 dark:hover:bg-orange-900/20"
                            : "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white"
                    )}
                >
                    {group.isJoined ? "Đã tham gia" : "Tham gia"}
                </Button>
            </CardFooter>
        </Card>
    );
}
