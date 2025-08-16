'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Shield, Crown } from "lucide-react";

interface Member {
    id: string;
    name: string;
    avatar?: string;
    role: string;
    isOnline: boolean;
}

interface MembersDialogProps {
    isOpen: boolean;
    onClose: () => void;
    members: Member[];
    currentUserRole?: string;
    onManageMember?: (memberId: string, action: string) => void;
}

export function MembersDialog({
    isOpen,
    onClose,
    members,
    currentUserRole = "member",
    onManageMember
}: MembersDialogProps) {
    const handleMemberAction = (memberId: string, action: string) => {
        onManageMember?.(memberId, action);
        console.log(`Action ${action} for member ${memberId}`);
    };

    const canManageMembers = currentUserRole === "admin" || currentUserRole === "moderator";

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Thành viên nhóm</DialogTitle>
                </DialogHeader>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                    {members.map((member) => (
                        <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800">
                            <div className="relative">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={member.avatar} alt={member.name} />
                                    <AvatarFallback>
                                        {member.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                {member.isOnline && (
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium truncate">{member.name}</p>

                                    {/* Role Badge */}
                                    {member.role === "admin" && (
                                        <Crown className="h-3 w-3 text-yellow-500" />
                                    )}
                                    {member.role === "moderator" && (
                                        <Shield className="h-3 w-3 text-blue-500" />
                                    )}
                                </div>

                                <p className="text-xs text-gray-500 capitalize">
                                    {member.role === "admin" ? "Quản trị viên" :
                                        member.role === "moderator" ? "Điều hành viên" : "Thành viên"}
                                </p>
                            </div>

                            {/* Member Actions */}
                            {canManageMembers && member.role !== "admin" && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        {member.role === "member" && (
                                            <DropdownMenuItem onClick={() => handleMemberAction(member.id, "promote")}>
                                                <Shield className="h-4 w-4 mr-2" />
                                                Thăng cấp
                                            </DropdownMenuItem>
                                        )}
                                        {member.role === "moderator" && (
                                            <DropdownMenuItem onClick={() => handleMemberAction(member.id, "demote")}>
                                                Hạ cấp
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem
                                            onClick={() => handleMemberAction(member.id, "kick")}
                                            className="text-red-600"
                                        >
                                            Kick khỏi nhóm
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}





