import { useState, useRef, useEffect, useCallback, ChangeEvent } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';
import { useGroupOperations } from '@/hooks/useGroupOperations';
import {
    GroupMessage,
    GroupMember,
    GroupSettings,
    FileUpload
} from '../types/group.types';

export const useGroupChat = (groupId: string, groupName: string) => {
    const { addNotification } = useNotificationStore();
    const { user } = useAuthStore();
    const { getGroupById } = useGroupOperations();

    console.log('useGroupChat initialized:', { groupId, groupName, user });

    // Core state
    const [messages, setMessages] = useState<GroupMessage[]>([]);
    const [members, setMembers] = useState<GroupMember[]>([]);
    const [settings, setSettings] = useState<GroupSettings | null>(null);
    const [pinnedMessages, setPinnedMessages] = useState<GroupMessage[]>([]);
    const [groupData, setGroupData] = useState<any>(null);
    const [isInitialized, setIsInitialized] = useState(false);

    // UI state
    const [searchQuery, setSearchQuery] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [typingUsers] = useState<GroupMember[]>([]);
    const [showMembers, setShowMembers] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showPinnedMessages, setShowPinnedMessages] = useState(false);
    const [showSearchResults, setShowSearchResults] = useState(false);

    // Message state
    const [selectedMessage, setSelectedMessage] = useState<GroupMessage | null>(null);
    const [replyToMessage, setReplyToMessage] = useState<GroupMessage | null>(null);
    const [editingMessage, setEditingMessage] = useState<GroupMessage | null>(null);
    const [newMessage, setNewMessage] = useState('');

    // Picker states
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showMentionPicker, setShowMentionPicker] = useState(false);
    const [showFilePicker, setShowFilePicker] = useState(false);
    const [showPollDialog, setShowPollDialog] = useState(false);

    // Initialize group data
    useEffect(() => {
        if (groupId && !isInitialized) {
            initializeGroup();
        }
    }, [groupId, isInitialized]);

    const initializeGroup = async () => {
        try {
            console.log('Initializing group with real API data...');

            // Fetch real group data from API
            const result = await getGroupById(groupId);
            if (result && result.data) {
                console.log('Group data loaded in useGroupChat:', result.data);
                setGroupData(result.data);

                // Convert API members to GroupMember format
                const apiMembers = result.data.members || [];
                const convertedMembers: GroupMember[] = apiMembers.map((member: any) => ({
                    id: member.userId,
                    name: member.fullName,
                    fullName: member.fullName,
                    avatar: member.avatarUrl,
                    role: member.role === 3 ? 'admin' : member.role === 2 ? 'moderator' : 'member',
                    isOnline: true, // Default to true for now
                    joinedAt: new Date(),
                }));

                // Add current user if not in members list
                const currentUserExists = convertedMembers.find(m => m.id === user?.id);
                if (!currentUserExists && user) {
                    const currentUser: GroupMember = {
                        id: user.id,
                        name: user.fullName || 'Bạn',
                        fullName: user.fullName,
                        avatar: user.avatar || undefined,
                        role: 'member',
                        isOnline: true,
                        joinedAt: new Date(),
                    };
                    convertedMembers.push(currentUser);
                }

                setMembers(convertedMembers);

                // Create settings from API data
                const defaultSettings: GroupSettings = {
                    id: groupId,
                    allowInvite: true,
                    adminOnlyMessages: false,
                    slowMode: false,
                    allowFileSharing: true,
                    allowVoiceMessages: true,
                    allowPolls: true,
                    autoDeleteMessages: false,
                    pinnedMessages: [],
                    admins: convertedMembers.filter(m => m.role === 'admin'),
                    moderators: convertedMembers.filter(m => m.role === 'moderator'),
                    members: convertedMembers,
                };

                setSettings(defaultSettings);



                setIsInitialized(true);
            } else {
                console.error('Failed to load group data from API');
                setIsInitialized(true);
            }
        } catch (error) {
            console.error('Error loading group data:', error);
            setIsInitialized(true);
        }
    };

    // Send message
    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim()) return;

        const message: GroupMessage = {
            id: Date.now().toString(),
            content,
            author: members[0] || {
                id: user?.id || '1',
                name: user?.fullName || 'Bạn',
                fullName: user?.fullName,
                avatar: user?.avatar || undefined,
                role: 'admin',
                isOnline: true,
                joinedAt: new Date(),
            },
            timestamp: new Date(),
            type: 'text',
            reactions: [],
            replyTo: replyToMessage || undefined,
            isPinned: false,
        };

        setMessages(prev => [...prev, message]);
        setReplyToMessage(null);
        setNewMessage('');

        // Scroll to bottom
        setTimeout(scrollToBottom, 100);

        addNotification({
            title: 'Tin nhắn mới',
            message: `${message.author.name}: ${content}`,
            type: 'info',
        });
    }, [members, user, replyToMessage, addNotification]);

    // File upload handler
    const handleFileUpload = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        Array.from(files).forEach(file => {
            const fileUpload: FileUpload = {
                id: Date.now().toString(),
                name: file.name,
                url: URL.createObjectURL(file),
                type: file.type,
                size: file.size,
                uploadedBy: members[0] || {
                    id: user?.id || '1',
                    name: user?.fullName || 'Bạn',
                    fullName: user?.fullName,
                    avatar: user?.avatar || undefined,
                    role: 'admin',
                    isOnline: true,
                    joinedAt: new Date(),
                },
                uploadedAt: new Date(),
            };

            // Create message for file
            const messageType = file.type.startsWith('image/') ? 'image' : 'file';
            const message: GroupMessage = {
                id: Date.now().toString() + '_' + file.name,
                content: `${messageType === 'image' ? '📷' : '📎'} ${file.name}`,
                author: members[0] || {
                    id: user?.id || '1',
                    name: user?.fullName || 'Bạn',
                    fullName: user?.fullName,
                    avatar: user?.avatar || undefined,
                    role: 'admin',
                    isOnline: true,
                    joinedAt: new Date(),
                },
                timestamp: new Date(),
                type: messageType,
                reactions: [],
                attachments: [fileUpload],
                isPinned: false,
            };

            setMessages(prev => [...prev, message]);
        });

        // Reset file input
        event.target.value = '';
    }, [members, user]);

    // Emoji select handler
    const handleEmojiSelect = useCallback((emoji: string) => {
        setNewMessage(prev => prev + emoji);
        setShowEmojiPicker(false);
    }, []);

    // Other handlers
    const deleteMessage = useCallback((message: GroupMessage) => {
        setMessages(prev => prev.filter(m => m.id !== message.id));
    }, []);

    const editMessageHandler = useCallback((message: GroupMessage) => {
        setEditingMessage(message);
        setNewMessage(message.content);
    }, []);

    const pinMessage = useCallback((message: GroupMessage) => {
        setMessages(prev => prev.map(m =>
            m.id === message.id ? { ...m, isPinned: !m.isPinned } : m
        ));
        setPinnedMessages(prev =>
            message.isPinned
                ? prev.filter(m => m.id !== message.id)
                : [...prev, { ...message, isPinned: true }]
        );
    }, []);

    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const scrollToBottom = useCallback(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
        }
    }, []);

    return {
        // State
        messages,
        members,
        settings,
        pinnedMessages,
        searchQuery,
        isTyping,
        typingUsers,
        showMembers,
        showSettings,
        showPinnedMessages,
        showSearchResults,
        selectedMessage,
        replyToMessage,
        editingMessage,
        newMessage,
        showEmojiPicker,
        showMentionPicker,
        showFilePicker,
        showPollDialog,

        // Setters
        setSearchQuery,
        setShowMembers,
        setShowSettings,
        setShowPinnedMessages,
        setShowSearchResults,
        setSelectedMessage,
        setReplyToMessage,
        setEditMessage: setEditingMessage,
        setNewMessage,
        setShowEmojiPicker,
        setShowMentionPicker,
        setShowFilePicker,
        setShowPollDialog,

        // Actions
        sendMessage,
        handleFileUpload,
        handleEmojiSelect,
        deleteMessage,
        editMessage: editMessageHandler,
        pinMessage,
        scrollToBottom,

        // Missing properties for compatibility
        searchResults: [],
        isLoading: false,
        unpinMessage: () => { },
        reactToMessage: () => { },
        scrollAreaRef,
    };
};