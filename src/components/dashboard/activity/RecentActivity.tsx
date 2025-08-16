"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    MessageCircle,
    UserPlus,
    Settings,
    Calendar,
    Users,
    Star
} from "lucide-react";

interface ActivityItem {
    id: string;
    type: 'message' | 'member_joined' | 'settings_changed' | 'event_created' | 'group_created' | 'pinned_message';
    user: {
        name: string;
        avatar?: string;
    };
    description: string;
    time: string;
    groupName?: string;
}

// TODO: Fetch activities from API
const activities: ActivityItem[] = [];

const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
        case 'message':
            return <MessageCircle className="h-4 w-4" />;
        case 'member_joined':
            return <UserPlus className="h-4 w-4" />;
        case 'settings_changed':
            return <Settings className="h-4 w-4" />;
        case 'event_created':
            return <Calendar className="h-4 w-4" />;
        case 'group_created':
            return <Users className="h-4 w-4" />;
        case 'pinned_message':
            return <Star className="h-4 w-4" />;
        default:
            return <MessageCircle className="h-4 w-4" />;
    }
};

const getActivityColor = (type: ActivityItem['type']) => {
    switch (type) {
        case 'message':
            return 'bg-blue-500';
        case 'member_joined':
            return 'bg-green-500';
        case 'settings_changed':
            return 'bg-orange-500';
        case 'event_created':
            return 'bg-purple-500';
        case 'group_created':
            return 'bg-cyan-500';
        case 'pinned_message':
            return 'bg-yellow-500';
        default:
            return 'bg-gray-500';
    }
};

interface RecentActivityProps {
    className?: string;
    limit?: number;
}

export function RecentActivity({ className, limit = 5 }: RecentActivityProps) {
    const displayActivities = activities.slice(0, limit);

    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="text-lg font-semibold">Hoạt động gần đây</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {displayActivities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3">
                            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-white ${getActivityColor(activity.type)}`}>
                                {getActivityIcon(activity.type)}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <Avatar className="h-6 w-6">
                                        <AvatarImage src={activity.user.avatar} alt={activity.user.name} />
                                        <AvatarFallback className="text-xs">
                                            {activity.user.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="font-medium text-sm">{activity.user.name}</span>
                                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    {activity.description}
                                </p>

                                {activity.groupName && (
                                    <Badge variant="secondary" className="mt-1 text-xs">
                                        {activity.groupName}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {displayActivities.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>Chưa có hoạt động nào</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default RecentActivity;


