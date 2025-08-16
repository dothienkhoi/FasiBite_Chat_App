"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Group } from "@/types/group";
import { Users, Settings, Eye, Lock, Globe, Calendar, MessageSquare } from "lucide-react";
import { formatMemberCount, formatCreationTime, getGroupInitials } from "@/lib/utils/groupUtils";

interface GroupCardProps {
    group: Group;
    variant?: 'default' | 'compact';
    onJoin?: (groupId: string) => void;
    onLeave?: (groupId: string) => void;
    onView?: (groupId: string) => void;
    onSettings?: (groupId: string) => void;
}

export function GroupCard({
    group,
    variant = 'default',
    onJoin,
    onLeave,
    onView,
    onSettings
}: GroupCardProps) {
    const isJoined = group.isJoined;
    const isAdmin = group.isCreated;

    const handleJoin = () => {
        onJoin?.(group.groupId);
    };

    const handleLeave = () => {
        onLeave?.(group.groupId);
    };

    const handleView = () => {
        onView?.(group.groupId);
    };

    const handleSettings = () => {
        onSettings?.(group.groupId);
    };

    const getGroupTypeIcon = () => {
        return group.groupType === 1 ? (
            <Globe className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
        ) : (
            <Lock className="h-3 w-3 sm:h-4 sm:w-4 text-orange-500" />
        );
    };

    const getGroupTypeLabel = () => {
        return group.groupType === 1 ? 'Công khai' : 'Riêng tư';
    };

    const getGroupTypeBadgeVariant = () => {
        return group.groupType === 1 ? 'default' : 'secondary';
    };

    if (variant === 'compact') {
        return (
            <Card className="group hover:shadow-lg transition-all duration-300 border-slate-200 dark:border-slate-700">
                <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <Avatar className="h-8 w-8 sm:h-10 sm:w-10">
                            <AvatarImage src={group.groupAvatarUrl} alt={group.groupName} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs sm:text-sm">
                                {getGroupInitials(group.groupName)}
                            </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 sm:gap-2 mb-1">
                                <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate text-sm sm:text-base">
                                    {group.groupName}
                                </h3>
                                {getGroupTypeIcon()}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 truncate">
                                {group.description}
                            </p>
                            <div className="flex items-center gap-1 sm:gap-2 mt-1">
                                <Users className="h-3 w-3 text-slate-500" />
                                <span className="text-xs text-slate-500">{formatMemberCount(group.memberCount)}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2">
                            {isJoined ? (
                                <>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={handleView}
                                        className="text-blue-600 border-blue-200 hover:bg-blue-50 h-7 w-7 sm:h-8 sm:w-8 p-0"
                                    >
                                        <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                    </Button>
                                    {isAdmin && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleSettings}
                                            className="text-slate-600 border-slate-200 hover:bg-slate-50 h-7 w-7 sm:h-8 sm:w-8 p-0"
                                        >
                                            <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <Button
                                    size="sm"
                                    onClick={handleJoin}
                                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-xs sm:text-sm px-2 sm:px-3"
                                >
                                    Tham gia
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="group hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-700 overflow-hidden">
            {/* Cover Image */}
            <div className="h-24 sm:h-32 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 relative">
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
                    <Badge variant={getGroupTypeBadgeVariant()} className="text-xs">
                        {getGroupTypeIcon()}
                        <span className="ml-1 hidden sm:inline">{getGroupTypeLabel()}</span>
                    </Badge>
                </div>
            </div>

            <CardContent className="p-4 sm:p-6">
                {/* Header */}
                <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <Avatar className="h-12 w-12 sm:h-16 sm:w-16 -mt-6 sm:-mt-8 border-2 sm:border-4 border-white dark:border-slate-800 shadow-lg">
                        <AvatarImage src={group.groupAvatarUrl} alt={group.groupName} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm sm:text-lg font-bold">
                            {getGroupInitials(group.groupName)}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                            {group.groupName}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                            {group.description}
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3 sm:mb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1">
                        <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span>{formatMemberCount(group.memberCount)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span>Tạo {formatCreationTime(group.createdAt)}</span>
                    </div>
                </div>

                {/* Tags */}
                {group.tags && group.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                        {group.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                                {tag}
                            </Badge>
                        ))}
                        {group.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{group.tags.length - 3}
                            </Badge>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {isJoined ? (
                        <>
                            <Button
                                onClick={handleView}
                                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm"
                            >
                                <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                <span className="hidden sm:inline">Xem nhóm</span>
                                <span className="sm:hidden">Xem</span>
                            </Button>
                            <div className="flex items-center gap-1 sm:gap-2">
                                {isAdmin && (
                                    <Button
                                        variant="outline"
                                        onClick={handleSettings}
                                        className="text-slate-600 border-slate-200 hover:bg-slate-50 h-8 w-8 sm:h-9 sm:w-9 p-0"
                                    >
                                        <Settings className="h-3 w-3 sm:h-4 sm:w-4" />
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    onClick={handleLeave}
                                    className="text-red-600 border-red-200 hover:bg-red-50 text-xs sm:text-sm px-2 sm:px-3"
                                >
                                    <span className="hidden sm:inline">Rời nhóm</span>
                                    <span className="sm:hidden">Rời</span>
                                </Button>
                            </div>
                        </>
                    ) : (
                        <Button
                            onClick={handleJoin}
                            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-sm"
                        >
                            <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Tham gia nhóm</span>
                            <span className="sm:hidden">Tham gia</span>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
