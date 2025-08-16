import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export interface ProfileData {
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    bio: string;
    avatarUrl: string | null;
    twoFactorEnabled: boolean;
    avatar: string | null;
}

export interface SecurityData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export function useProfileData() {
    const { user } = useAuthStore();

    // Profile form state
    const [profileData, setProfileData] = useState<ProfileData>({
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth) : new Date(),
        bio: user?.bio || "",
        avatarUrl: user?.avatarUrl || null,
        twoFactorEnabled: user?.twoFactorEnabled || false,
        avatar: user?.avatar || null,
    });

    // Security form state
    const [securityData, setSecurityData] = useState<SecurityData>({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    // Sync profileData with user data when user changes
    // BUT completely avoid avatar sync to prevent any conflicts
    useEffect(() => {
        console.log('=== useProfileData useEffect TRIGGERED ===');
        console.log('User changed:', user);
        console.log('User avatar URL:', user?.avatarUrl);
        console.log('Current profileData avatar URL:', profileData.avatarUrl);

        if (user) {
            setProfileData(prev => {
                // NEVER update avatar here - avatar is managed manually in ProfileTab
                const updated = {
                    ...prev,
                    firstName: user.firstName || prev.firstName,
                    lastName: user.lastName || prev.lastName,
                    dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : prev.dateOfBirth,
                    bio: user.bio || prev.bio,
                    twoFactorEnabled: user.twoFactorEnabled ?? prev.twoFactorEnabled,
                    // KEEP current avatar - don't sync from user
                    avatarUrl: prev.avatarUrl,
                    avatar: prev.avatar,
                };

                console.log('=== useProfileData UPDATING (NO AVATAR SYNC) ===');
                console.log('Previous profileData avatar (preserved):', prev.avatarUrl);
                console.log('User avatar (ignored):', user.avatarUrl);
                console.log('Final avatar (unchanged):', updated.avatarUrl);

                return updated;
            });
        }
    }, [user?.id, user?.firstName, user?.lastName, user?.bio, user?.twoFactorEnabled]);

    // DISABLED: No automatic avatar sync to prevent conflicts
    // Avatar is managed manually in ProfileTab component
    // 
    // useEffect(() => {
    //     // Sync avatar only once on initial mount
    //     if (user?.avatarUrl && !profileData.avatarUrl) {
    //         console.log('=== INITIAL AVATAR SYNC ===');
    //         setProfileData(prev => ({
    //             ...prev,
    //             avatarUrl: user.avatarUrl,
    //             avatar: user.avatar
    //         }));
    //     }
    // }, []);

    // Manual avatar sync - only called from ProfileTab when needed
    const syncAvatarFromUser = () => {
        if (user?.avatarUrl) {
            console.log('=== MANUAL AVATAR SYNC ===');
            console.log('Syncing avatar from user to profileData:', user.avatarUrl);

            setProfileData(prev => ({
                ...prev,
                avatarUrl: user.avatarUrl,
                avatar: user.avatar
            }));
        }
    };

    // Reset functions for form cleanup
    const resetProfileData = () => {
        setProfileData({
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth) : new Date(),
            bio: user?.bio || "",
            avatarUrl: user?.avatarUrl || null,
            twoFactorEnabled: user?.twoFactorEnabled || false,
            avatar: user?.avatar || null,
        });
    };

    const resetSecurityData = () => {
        setSecurityData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
    };

    return {
        // Profile data
        profileData,
        setProfileData,
        resetProfileData,

        // Security data
        securityData,
        setSecurityData,
        resetSecurityData,

        // User data
        user,

        // Manual avatar sync
        syncAvatarFromUser,
    };
}