"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Users,
    UserPlus,
    Search,
    X,
    Mail,
    Copy,
    Check,
    User,
    AtSign,
    Hash,
    Globe,
    CheckCircle,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useGroupOperations } from "@/hooks/useGroupOperations";
import { InviteCandidate } from "@/types/group";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface InviteMembersProps {
    groupId: string;
    groupName: string;
    isOpen: boolean;
    onClose: () => void;
    onInviteSuccess?: (members: InviteCandidate[]) => void;
}

export function InviteMembers({
    groupId,
    groupName,
    isOpen,
    onClose,
    onInviteSuccess
}: InviteMembersProps) {
    const { user } = useAuthStore();
    const { addNotification } = useNotificationStore();
    const { getInviteCandidates, inviteUsersToGroup, createInviteLink, isLoading } = useGroupOperations();

    const [searchQuery, setSearchQuery] = useState('');
    const [inviteMethod, setInviteMethod] = useState<'email' | 'link'>('email');
    const [inviteLink, setInviteLink] = useState('');
    const [invitationCode, setInvitationCode] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [isGeneratingLink, setIsGeneratingLink] = useState(false);
    const [isLinkGenerated, setIsLinkGenerated] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [selectedMembers, setSelectedMembers] = useState<InviteCandidate[]>([]);

    // Real API data for available members
    const [availableMembers, setAvailableMembers] = useState<InviteCandidate[]>([]);

    // Generate invite link when switching to link tab
    const handleGenerateLink = async () => {
        if (isLinkGenerated) return;

        setIsGeneratingLink(true);
        try {
            const result = await createInviteLink(groupId);
            if (result && result.success && result.data) {
                // Use frontend URL instead of backend URL
                const frontendUrl = `${window.location.origin}/dashboard/invite/${result.data.invitationCode}`;
                setInviteLink(frontendUrl);
                setInvitationCode(result.data.invitationCode);
                setIsLinkGenerated(true);
                toast.success("Liên kết mời đã được tạo thành công!");
            }
        } catch (error) {
            console.error('Error generating invite link:', error);
            toast.error("Có lỗi xảy ra khi tạo liên kết mời");
        } finally {
            setIsGeneratingLink(false);
        }
    };

    // Auto-generate link when switching to link tab
    useEffect(() => {
        if (inviteMethod === 'link' && !isLinkGenerated) {
            handleGenerateLink();
        }
    }, [inviteMethod]);

    // Search users when search query changes
    const searchUsers = useCallback(async (query: string) => {
        if (!query.trim()) {
            setAvailableMembers([]);
            return;
        }

        setIsSearching(true);
        try {
            console.log('Searching for users with query:', query);
            const candidates = await getInviteCandidates(groupId, query);

            if (candidates) {
                console.log('Found candidates:', candidates);
                setAvailableMembers(candidates);
            } else {
                setAvailableMembers([]);
            }
        } catch (error) {
            console.error('Error searching users:', error);
            setAvailableMembers([]);
        } finally {
            setIsSearching(false);
        }
    }, [groupId, getInviteCandidates]);

    // Debounced search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            searchUsers(searchQuery);
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchQuery, searchUsers]);

    // Filter members based on search
    const filteredMembers = availableMembers.filter(member =>
        member.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleMemberToggle = (userId: string) => {
        setSelectedMembers(prev => {
            const isSelected = prev.some(member => member.userId === userId);
            if (isSelected) {
                return prev.filter(member => member.userId !== userId);
            } else {
                const member = availableMembers.find(m => m.userId === userId);
                return member ? [...prev, member] : prev;
            }
        });
    };

    const handleSelectAll = () => {
        const allSelected = filteredMembers.every(member =>
            selectedMembers.some(selected => selected.userId === member.userId)
        );

        if (allSelected) {
            // Deselect all
            setSelectedMembers(prev =>
                prev.filter(selected =>
                    !filteredMembers.some(member => member.userId === selected.userId)
                )
            );
        } else {
            // Select all filtered members
            const newSelected = [...selectedMembers];
            filteredMembers.forEach(member => {
                if (!newSelected.some(selected => selected.userId === member.userId)) {
                    newSelected.push(member);
                }
            });
            setSelectedMembers(newSelected);
        }
    };

    const handleInviteSelected = async () => {
        if (selectedMembers.length === 0) {
            toast.error("Vui lòng chọn ít nhất một thành viên để mời");
            return;
        }

        try {
            const userIds = selectedMembers.map(member => member.userId);
            console.log('Inviting users:', userIds);

            const result = await inviteUsersToGroup(groupId, userIds);

            if (result && result.success) {
                // Add notification
                addNotification({
                    title: "Đã gửi lời mời thành công! 📧",
                    message: result.message || `Đã gửi lời mời cho ${selectedMembers.length} thành viên vào nhóm "${groupName}"`,
                    type: "success",
                    icon: "📧",
                });

                // Reset selections
                setSelectedMembers([]);
                setAvailableMembers([]);
                setSearchQuery('');

                // Call success callback
                onInviteSuccess?.(selectedMembers);

                // Close dialog
                onClose();
            }
        } catch (error) {
            console.error('Error inviting users:', error);
            toast.error("Có lỗi xảy ra khi gửi lời mời");
        }
    };

    const handleCopyLink = async () => {
        if (!inviteLink) return;

        try {
            await navigator.clipboard.writeText(inviteLink);
            setIsCopied(true);
            toast.success("Đã sao chép link mời");
            setTimeout(() => setIsCopied(false), 2000);
        } catch (error) {
            toast.error("Không thể sao chép link");
        }
    };

    const handleShareLink = async () => {
        if (!inviteLink) return;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Tham gia nhóm ${groupName}`,
                    text: `Bạn được mời tham gia nhóm "${groupName}". Nhấp vào liên kết để tham gia:`,
                    url: inviteLink,
                });
            } catch (error) {
                console.error('Error sharing link:', error);
                // Fallback to copy if sharing fails
                handleCopyLink();
            }
        } else {
            // Fallback to copy if Web Share API is not available
            handleCopyLink();
        }
    };

    const handleClose = () => {
        setInviteLink('');
        setInvitationCode('');
        setIsCopied(false);
        setIsLinkGenerated(false);
        setSelectedMembers([]);
        setAvailableMembers([]);
        setSearchQuery('');
        onClose();
    };

    const isMemberSelected = (userId: string) => {
        return selectedMembers.some(member => member.userId === userId);
    };

    const allFilteredSelected = filteredMembers.length > 0 &&
        filteredMembers.every(member => isMemberSelected(member.userId));

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
                <DialogHeader className="flex items-start justify-between">
                    <div>
                        <DialogTitle className="flex items-center gap-2">
                            <UserPlus className="h-5 w-5" />
                            Mời thành viên mới vào nhóm &quot;{groupName}&quot;
                        </DialogTitle>
                        <DialogDescription>
                            Tìm kiếm và mời người dùng vào nhóm
                        </DialogDescription>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleClose}
                        className="h-6 w-6 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Invite Method Tabs */}
                    <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                        <Button
                            variant={inviteMethod === 'email' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setInviteMethod('email')}
                            className="flex-1"
                        >
                            <Mail className="h-4 w-4 mr-2" />
                            Email
                        </Button>
                        <Button
                            variant={inviteMethod === 'link' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setInviteMethod('link')}
                            className="flex-1"
                        >
                            <Globe className="h-4 w-4 mr-2" />
                            Link
                        </Button>
                    </div>

                    {/* Email Invite */}
                    {inviteMethod === 'email' && (
                        <div className="space-y-4">
                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Tìm kiếm theo tên hoặc email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>

                            {/* Member List */}
                            <div className="max-h-64 overflow-y-auto space-y-2">
                                <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <span className="text-sm font-medium">
                                        {filteredMembers.length} người dùng
                                    </span>
                                    {filteredMembers.length > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleSelectAll}
                                            className="text-xs"
                                        >
                                            {allFilteredSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                                        </Button>
                                    )}
                                </div>

                                {isSearching && (
                                    <div className="text-center py-8">
                                        <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                        <p className="text-sm text-gray-500">Đang tìm kiếm...</p>
                                    </div>
                                )}

                                {!isSearching && filteredMembers.map((member) => (
                                    <div
                                        key={member.userId}
                                        className={cn(
                                            "flex items-center justify-between p-3 rounded-lg border transition-all duration-200",
                                            isMemberSelected(member.userId)
                                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                                : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="checkbox"
                                                checked={isMemberSelected(member.userId)}
                                                onChange={() => handleMemberToggle(member.userId)}
                                                className="h-4 w-4 text-blue-600 rounded"
                                            />
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                                                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                        {member.fullName.charAt(0)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium">{member.fullName}</p>
                                                    <p className="text-xs text-gray-500">Người dùng</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {!isSearching && searchQuery && filteredMembers.length === 0 && (
                                    <div className="text-center py-8">
                                        <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Không tìm thấy người dùng
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Thử thay đổi từ khóa tìm kiếm
                                        </p>
                                    </div>
                                )}

                                {!isSearching && !searchQuery && (
                                    <div className="text-center py-8">
                                        <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Nhập từ khóa để tìm kiếm
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Tìm kiếm theo tên người dùng
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Link Invite */}
                    {inviteMethod === 'link' && (
                        <div className="space-y-4">
                            {!isLinkGenerated ? (
                                <div className="text-center space-y-4">
                                    <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                                        <p className="text-sm text-blue-700 dark:text-blue-300">
                                            Liên kết mời sẽ cho phép người dùng tham gia nhóm mà không cần được mời trực tiếp.
                                        </p>
                                    </div>
                                    <Button
                                        onClick={handleGenerateLink}
                                        disabled={isGeneratingLink}
                                        className="w-full"
                                    >
                                        {isGeneratingLink ? (
                                            <>
                                                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                                Đang tạo liên kết...
                                            </>
                                        ) : (
                                            <>
                                                <Globe className="h-4 w-4 mr-2" />
                                                Tạo liên kết mời
                                            </>
                                        )}
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">Link mời</span>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                                <span className="text-xs text-green-600 dark:text-green-400">Đã tạo</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Input
                                                value={inviteLink}
                                                readOnly
                                                className="flex-1"
                                            />
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleCopyLink}
                                                className="flex items-center gap-1"
                                            >
                                                {isCopied ? (
                                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                                ) : (
                                                    <Copy className="h-3 w-3" />
                                                )}
                                                {isCopied ? 'Đã sao chép' : 'Sao chép'}
                                            </Button>
                                        </div>

                                        {invitationCode && (
                                            <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-xs font-mono text-gray-600 dark:text-gray-400">
                                                Mã mời: {invitationCode}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <DialogFooter className="flex items-center justify-between">
                    <div className="text-xs text-gray-500">
                        {inviteMethod === 'email' && (
                            <span>
                                Đã chọn: {selectedMembers.length} thành viên
                            </span>
                        )}
                        {inviteMethod === 'link' && isLinkGenerated && (
                            <span>
                                Liên kết đã sẵn sàng để chia sẻ
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={handleClose}>
                            Hủy
                        </Button>
                        <Button
                            onClick={inviteMethod === 'link' ? handleShareLink : handleInviteSelected}
                            disabled={isLoading || (inviteMethod === 'email' && selectedMembers.length === 0) || (inviteMethod === 'link' && !isLinkGenerated)}
                            className="flex items-center gap-2"
                        >
                            {isLoading ? (
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : (
                                <UserPlus className="h-4 w-4" />
                            )}
                            {inviteMethod === 'link' ? 'Chia sẻ link' : 'Gửi lời mời'}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
