/**
 * Utility functions for URL handling
 */

/**
 * Converts backend URL to frontend URL
 * @param url - The URL from backend API
 * @returns The converted URL for frontend use
 */
export const convertBackendUrlToFrontend = (url: string): string => {
    if (!url) return url;

    // Replace backend domain with frontend domain
    if (url.includes('localhost:7007')) {
        return url.replace('https://localhost:7007', 'http://localhost:3000');
    }

    // Replace other potential backend domains
    if (url.includes('https://')) {
        return url.replace('https://', 'http://');
    }

    return url;
};

/**
 * Gets the current frontend base URL
 * @returns The frontend base URL
 */
export const getFrontendBaseUrl = (): string => {
    if (typeof window !== 'undefined') {
        return window.location.origin;
    }
    return 'http://localhost:3000';
};

/**
 * Creates a fallback invite link for a group
 * @param groupId - The group ID
 * @returns The fallback invite link
 */
export const createFallbackInviteLink = (groupId: string): string => {
    const cleanGroupId = groupId.replace(/^group-/, '');
    return `${getFrontendBaseUrl()}/invite/group/${cleanGroupId}`;
};

