"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Users,
    Crown,
    Shield,
    X,
    MoreVertical,
    UserMinus,
    UserPlus
} from "lucide-react";
import { GroupMember, GroupSettings } from "../types/group.types";

interface GroupMembersProps {
    members: GroupMember[];
    settings: GroupSettings | null;
    onClose: () => void;
}

export function GroupMembers({ members, settings, onClose }: GroupMembersProps) {
    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'admin':
                return <Badge className="bg-red-500 text-white"><Crown className="h-3 w-3 mr-1" />Admin</Badge>;
            case 'moderator':
                return <Badge className="bg-blue-500 text-white"><Shield className="h-3 w-3 mr-1" />Mod</Badge>;
            default:
                return <Badge variant="secondary">Thành viên</Badge>;
        }
    };

    const getStatusColor = (isOnline: boolean) => {
        return isOnline ? "bg-green-500" : "bg-gray-400";
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader className="pb-4 border-b">
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Thành viên ({members.length})
                    </CardTitle>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="flex-1 p-0">
                <ScrollArea className="h-full">
                    <div className="p-4 space-y-3">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                            >
                                <div className="relative">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={member.avatar} />
                                        <AvatarFallback>
                                            {member.name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div
                                        className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${getStatusColor(member.isOnline)}`}
                                    />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-sm truncate">
                                            {member.fullName || member.name}
                                        </h4>
                                        {getRoleBadge(member.role)}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {member.isOnline ? 'Đang online' : 'Offline'}
                                    </p>
                                </div>

                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}


