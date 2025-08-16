"use client";

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Search,
    Phone,
    Video,
    MoreHorizontal,
    Hash,
    User,
    Users,
    ArrowLeft
} from 'lucide-react';
import { GroupDetailsModal } from '../../group/components/GroupDetailsModal';
import { VideoCallButton } from './VideoCallButton';
import { ActiveVideoCallIndicator } from './ActiveVideoCallIndicator';

// Function to generate consistent avatar color based on group name
const getGroupAvatarColor = (groupName: string): string => {
    // Use the same gradient as GroupCard for consistency
    return 'bg-gradient-to-br from-blue-500 to-purple-600';
};

interface ChatHeaderProps {
    conversation: {
        id: string;
        name: string;
        type: 'direct' | 'group';
        participants: Array<{
            id: string;
            name: string;
            email: string;
            avatar?: string;
            isOnline?: boolean;
        }>;
        memberCount?: number;
        conversationId?: number | null; // For video call
    };
    onBackToConversations?: () => void;
    onConversationUpdate?: (conversationId: string, updates: { memberCount?: number }) => void;
}

export function ChatHeader({ conversation, onBackToConversations, onConversationUpdate }: ChatHeaderProps) {
    const [isGroupDetailsOpen, setIsGroupDetailsOpen] = useState(false);
    const isGroup = conversation.type === 'group';
    const participant = conversation.participants[0];

    return (
        <>
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 flex-shrink-0">
                <div className="flex items-center space-x-3 min-w-0">
                    {/* Back button for mobile */}
                    {onBackToConversations && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onBackToConversations}
                            className="lg:hidden p-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    )}

                    <div className="relative flex-shrink-0">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={participant?.avatar} />
                            <AvatarFallback className={isGroup ? `${getGroupAvatarColor(conversation.name)} text-white font-semibold` : ''}>
                                {isGroup ? conversation.name.charAt(0).toUpperCase() : participant ? <User className="h-4 w-4" /> : '?'}
                            </AvatarFallback>
                        </Avatar>
                        {participant?.isOnline && !isGroup && (
                            <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center space-x-2">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                                {conversation.name}
                            </h2>
                            {isGroup && (
                                <Badge variant="secondary" className="text-xs flex-shrink-0">
                                    {conversation.memberCount || conversation.participants.length} thành viên
                                </Badge>
                            )}
                        </div>

                        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                            {isGroup ? (
                                <>
                                    <Users className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">Nhóm</span>
                                </>
                            ) : (
                                <>
                                    <User className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate">{participant?.isOnline ? 'Đang hoạt động' : 'Không hoạt động'}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                    <Button variant="ghost" size="sm" className="hidden sm:flex">
                        <Search className="h-4 w-4" />
                    </Button>

                    {/* Video Call Button - Only for groups */}
                    {isGroup && conversation.conversationId && (
                        <VideoCallButton
                            conversationId={conversation.conversationId}
                            conversationName={conversation.name}
                            disabled={false}
                        />
                    )}

                    {!isGroup && (
                        <>
                            <Button variant="ghost" size="sm" className="hidden sm:flex">
                                <Phone className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="hidden sm:flex">
                                <Video className="h-4 w-4" />
                            </Button>
                        </>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => isGroup ? setIsGroupDetailsOpen(true) : undefined}
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Active Video Call Indicator */}
            {isGroup && conversation.conversationId && (
                <ActiveVideoCallIndicator
                    conversationId={conversation.conversationId}
                    conversationName={conversation.name}
                />
            )}

            {/* Group Details Modal */}
            {isGroup && (
                <GroupDetailsModal
                    isOpen={isGroupDetailsOpen}
                    onClose={() => setIsGroupDetailsOpen(false)}
                    group={{
                        id: conversation.id,
                        name: conversation.name,
                        description: '', // TODO: Add description to conversation type
                        avatar: participant?.avatar,
                        memberCount: conversation.memberCount || conversation.participants.length,
                        isCreated: false // TODO: Add isCreated to conversation type
                    }}
                    onGroupUpdate={(groupId, updates) => {
                        if (onConversationUpdate) {
                            onConversationUpdate(conversation.id, updates);
                        }
                    }}
                />
            )}
        </>
    );
}
