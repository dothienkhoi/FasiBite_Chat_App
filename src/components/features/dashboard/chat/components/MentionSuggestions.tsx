"use client";

import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Loader2, Search, AtSign } from 'lucide-react';
import { MentionSuggestion } from '@/services/mentionService';

interface MentionSuggestionsProps {
    suggestions: MentionSuggestion[];
    isLoading: boolean;
    error: string | null;
    onSelect: (suggestion: MentionSuggestion) => void;
    onClose: () => void;
    searchValue: string;
    onSearchChange: (value: string) => void;
}

export function MentionSuggestions({
    suggestions,
    isLoading,
    error,
    onSelect,
    onClose,
    searchValue,
    onSearchChange
}: MentionSuggestionsProps) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedIndex(prev =>
                        prev < suggestions.length - 1 ? prev + 1 : 0
                    );
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedIndex(prev =>
                        prev > 0 ? prev - 1 : suggestions.length - 1
                    );
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (suggestions[selectedIndex]) {
                        onSelect(suggestions[selectedIndex]);
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    onClose();
                    break;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [suggestions, selectedIndex, onSelect, onClose]);

    // Reset selected index when suggestions change
    useEffect(() => {
        setSelectedIndex(0);
    }, [suggestions]);

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const getPresenceStatusColor = (status: number) => {
        switch (status) {
            case 1: return 'bg-green-500'; // Online
            case 2: return 'bg-yellow-500'; // Away
            case 3: return 'bg-red-500'; // Busy
            default: return 'bg-gray-400'; // Offline
        }
    };

    const getPresenceStatusText = (status: number) => {
        switch (status) {
            case 1: return 'Trực tuyến';
            case 2: return 'Vắng mặt';
            case 3: return 'Bận';
            default: return 'Ngoại tuyến';
        }
    };

    if (error) {
        return (
            <div className="absolute bottom-full left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 mb-2">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                    <AtSign className="w-4 h-4" />
                    <span className="text-sm">{error}</span>
                </div>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="absolute bottom-full left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg mb-2 max-h-64 overflow-hidden"
        >
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        ref={inputRef}
                        value={searchValue}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Tìm kiếm thành viên..."
                        className="pl-10 border-0 focus:ring-0 bg-transparent"
                    />
                </div>
            </div>

            {/* Suggestions List */}
            <div className="max-h-48 overflow-y-auto">
                {isLoading ? (
                    <div className="flex items-center justify-center p-4">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="ml-2 text-sm text-gray-500">Đang tải...</span>
                    </div>
                ) : suggestions.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                        Không tìm thấy thành viên
                    </div>
                ) : (
                    <div className="py-1">
                        {suggestions.map((suggestion, index) => (
                            <div
                                key={suggestion.userId}
                                className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${index === selectedIndex
                                        ? 'bg-blue-50 dark:bg-blue-900/20'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                                onClick={() => onSelect(suggestion)}
                            >
                                <div className="relative">
                                    <Avatar className="w-8 h-8">
                                        <AvatarImage src={suggestion.avatarUrl} />
                                        <AvatarFallback className="text-xs">
                                            {suggestion.fullName.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div
                                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${getPresenceStatusColor(suggestion.presenceStatus)}`}
                                        title={getPresenceStatusText(suggestion.presenceStatus)}
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900 dark:text-white truncate">
                                            {suggestion.fullName}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            @{suggestion.fullName.toLowerCase().replace(/\s+/g, '')}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <span className={getPresenceStatusColor(suggestion.presenceStatus).replace('bg-', 'text-')}>
                                            {getPresenceStatusText(suggestion.presenceStatus)}
                                        </span>
                                    </div>
                                </div>
                                <AtSign className="w-4 h-4 text-gray-400" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Nhấn Enter để chọn, Esc để hủy</span>
                    <span>{suggestions.length} thành viên</span>
                </div>
            </div>
        </div>
    );
}

