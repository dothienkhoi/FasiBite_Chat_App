"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft,
    Users,
    Settings,
    Search,
    Phone,
    Video,
    UserPlus,
    Globe,
    Lock
} from "lucide-react";
import { useGroupChat } from "../hooks/useGroupChat";
import { useGroupOperations } from "@/hooks/useGroupOperations";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { GroupMembers } from "./GroupMembers";
import { SettingsDialog } from "./SettingsDialog";
import { SearchDialog } from "./SearchDialog";
import { MembersDialog } from "./MembersDialog";
import { InviteMembers } from "./InviteMembers";
import { toast } from "sonner";

interface GroupChatPageProps {
    groupId: string;
}

export function GroupChatPage({ groupId }: GroupChatPageProps) {
    const router = useRouter();
    const { getGroupById, isLoading: isGroupLoading } = useGroupOperations();
    const [groupInfo, setGroupInfo] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showMembers, setShowMembers] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [showMembersDialog, setShowMembersDialog] = useState(false);
    const [showInvite, setShowInvite] = useState(false);

    // Fetch group details when component mounts
    useEffect(() => {
        const fetchGroupDetails = async () => {
            try {
                console.log('Fetching group details for:', groupId);
                const result = await getGroupById(groupId);
                if (result && result.data) {
                    console.log('Group details loaded:', result.data);
                    setGroupInfo(result.data);
                } else {
                    console.error('Failed to load group details');
                    toast.error('Không thể tải thông tin nhóm');
                }
            } catch (error) {
                console.error('Error fetching group details:', error);
                toast.error('Có lỗi xảy ra khi tải thông tin nhóm');
            } finally {
                setIsLoading(false);
            }
        };

        fetchGroupDetails();
    }, [groupId, getGroupById]);

    const {
        messages,
        members,
        settings,
        newMessage,
        setNewMessage,
        sendMessage,
        handleFileUpload,
        handleEmojiSelect,
        deleteMessage,
        editMessage,
        pinMessage,
        replyToMessage,
        setReplyToMessage,
        searchQuery,
        setSearchQuery
    } = useGroupChat(groupId, groupInfo?.groupName || `Nhóm ${groupId}`);

    const handleBack = () => {
        router.push("/dashboard/groups");
    };

    const handleSendMessage = async (content: string, files?: File[]) => {
        if (content.trim() || files?.length) {
            await sendMessage(content);
        }
    };

    if (isLoading || isGroupLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4">
                    <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-600 dark:text-slate-400">Đang tải nhóm...</p>
                </div>
            </div>
        );
    }

    if (!groupInfo) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4">
                    <p className="text-slate-600 dark:text-slate-400">Không tìm thấy thông tin nhóm</p>
                    <Button onClick={handleBack} variant="outline">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Quay lại
                    </Button>
                </div>
            </div>
        );
    }

    // Only render if we have real data
    if (!members.length || !settings) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center space-y-4">
                    <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-slate-600 dark:text-slate-400">Đang tải dữ liệu nhóm...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-white dark:bg-slate-900">
            {/* Header - Fixed at top */}
            <div className="flex-shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="p-4">
                    <div className="flex items-center justify-between">
                        {/* Left Section */}
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleBack}
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </Button>

                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Avatar className="h-12 w-12 border-2 border-white dark:border-slate-700 shadow-lg">
                                        <AvatarImage src={groupInfo.groupAvatarUrl} />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white font-semibold">
                                            {groupInfo.groupName.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full" />
                                </div>

                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h1 className="font-bold text-lg text-slate-900 dark:text-slate-100">
                                            {groupInfo.groupName}
                                        </h1>
                                        <Badge variant="secondary" className="text-xs">
                                            {groupInfo.groupType === 1 ? (
                                                <>
                                                    <Globe className="h-3 w-3 mr-1" />
                                                    Công khai
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="h-3 w-3 mr-1" />
                                                    Riêng tư
                                                </>
                                            )}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                                        <div className="flex items-center gap-1">
                                            <Users className="h-4 w-4" />
                                            <button
                                                onClick={() => setShowMembersDialog(true)}
                                                className="hover:text-blue-600 transition-colors"
                                            >
                                                {groupInfo.memberCount || 0} thành viên
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="h-2 w-2 bg-green-500 rounded-full" />
                                            <span>{members.filter(m => m.isOnline).length} đang online</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Section */}
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowSearch(true)}
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <Search className="h-5 w-5" />
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <Phone className="h-5 w-5" />
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <Video className="h-5 w-5" />
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowInvite(true)}
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <UserPlus className="h-5 w-5" />
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowSettings(true)}
                                className="hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                            >
                                <Settings className="h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content - Flexible height */}
            <div className="flex-1 flex min-h-0">
                {/* Chat Area - Takes remaining space */}
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Messages - Scrollable area */}
                    <div className="flex-1 overflow-hidden">
                        <MessageList
                            messages={messages}
                            currentUserId={members[0]?.id || "1"}
                            onEditMessage={editMessage}
                            onPinMessage={pinMessage}
                            onReplyToMessage={(message) => setReplyToMessage(message)}
                        />
                    </div>

                    {/* Message Input - Fixed at bottom */}
                    <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-700">
                        <MessageInput
                            onSend={handleSendMessage}
                            onFileUpload={handleFileUpload}
                            onEmojiSelect={handleEmojiSelect}
                            members={members}
                            replyToMessage={replyToMessage}
                            onCancelReply={() => setReplyToMessage(null)}
                        />
                    </div>
                </div>

                {/* Members Sidebar - Optional */}
                {showMembers && (
                    <div className="w-80 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                        <GroupMembers
                            members={members}
                            settings={settings}
                            onClose={() => setShowMembers(false)}
                        />
                    </div>
                )}
            </div>

            {/* Dialogs */}
            {settings && (
                <SettingsDialog
                    isOpen={showSettings}
                    onClose={() => setShowSettings(false)}
                    settings={{
                        notifications: true,
                        sounds: true,
                        showPreview: true,
                        isPrivate: false // TODO: Get privacy from group info
                    }}
                    onSettingChange={() => { }}
                />
            )}

            <SearchDialog
                isOpen={showSearch}
                onClose={() => setShowSearch(false)}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                searchResults={[]}
            />

            <MembersDialog
                isOpen={showMembersDialog}
                onClose={() => setShowMembersDialog(false)}
                members={members}
            />

            <InviteMembers
                isOpen={showInvite}
                onClose={() => setShowInvite(false)}
                groupId={groupId}
                groupName={groupInfo.groupName}
            />
        </div>
    );
}
