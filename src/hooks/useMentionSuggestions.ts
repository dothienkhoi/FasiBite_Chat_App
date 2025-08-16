import { useState, useEffect, useCallback } from 'react';
import { getMentionSuggestions, MentionSuggestion } from '@/services/mentionService';
import { useAuthStore } from '@/store/authStore';

export function useMentionSuggestions(groupId: string | null) {
    const { accessToken } = useAuthStore();
    const [suggestions, setSuggestions] = useState<MentionSuggestion[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchSuggestions = useCallback(async (search?: string) => {
        if (!groupId || !accessToken) {
            setSuggestions([]);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await getMentionSuggestions(accessToken, groupId, search);
            if (response.success) {
                setSuggestions(response.data);
            } else {
                setError(response.message || 'Không thể tải gợi ý');
                setSuggestions([]);
            }
        } catch (err) {
            console.error('Error fetching mention suggestions:', err);
            setError('Có lỗi xảy ra khi tải gợi ý');
            setSuggestions([]);
        } finally {
            setIsLoading(false);
        }
    }, [groupId, accessToken]);

    // Debounced search
    const searchSuggestions = useCallback(
        debounce((search: string) => {
            if (search.trim()) {
                fetchSuggestions(search.trim());
            } else {
                fetchSuggestions();
            }
        }, 300),
        [fetchSuggestions]
    );

    // Load initial suggestions
    useEffect(() => {
        if (groupId) {
            fetchSuggestions();
        }
    }, [groupId, fetchSuggestions]);

    return {
        suggestions,
        isLoading,
        error,
        searchSuggestions,
        fetchSuggestions
    };
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

