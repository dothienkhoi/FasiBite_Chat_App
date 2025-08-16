// src/hooks/useInvitations.ts

import { useState, useCallback } from 'react';
import InvitationService, { Invitation } from '@/services/invitationService';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/authStore';

export function useInvitations() {
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { accessToken, isAuthenticated } = useAuthStore();

    const fetchInvitations = useCallback(async () => {
        try {
            if (!isAuthenticated || !accessToken) {
                return;
            }

            setIsLoading(true);
            setError(null);

            const response = await InvitationService.getMyInvitations(accessToken);

            if (response.success) {
                setInvitations(response.data);
            } else {
                throw new Error(response.message || 'Failed to fetch invitations');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
            console.error('Error fetching invitations:', err);
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken]);

    const respondToInvitation = useCallback(async (invitationId: number, accept: boolean) => {
        try {
            if (!isAuthenticated || !accessToken) {
                throw new Error('User not authenticated');
            }

            setIsLoading(true);
            setError(null);

            const response = await InvitationService.respondToInvitation(invitationId, accept, accessToken);

            if (response.success) {
                // Remove the invitation from the list after responding
                setInvitations(prev => prev.filter(inv => inv.invitationId !== invitationId));

                toast.success(accept ? 'Đã chấp nhận lời mời' : 'Đã từ chối lời mời', {
                    description: response.message,
                });

                return response;
            } else {
                throw new Error(response.message || 'Failed to respond to invitation');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);

            toast.error('Lỗi', {
                description: errorMessage,
            });

            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken]);

    const acceptInvitation = useCallback((invitationId: number) => {
        return respondToInvitation(invitationId, true);
    }, [respondToInvitation]);

    const declineInvitation = useCallback((invitationId: number) => {
        return respondToInvitation(invitationId, false);
    }, [respondToInvitation]);

    return {
        invitations,
        isLoading,
        error,
        fetchInvitations,
        respondToInvitation,
        acceptInvitation,
        declineInvitation,
    };
}
