// utils/permissions.ts - Temporary permissions utilities

export const getUserPermissions = (userRole: string) => {
    const permissions = {
        canEdit: false,
        canDelete: false,
        canModerate: false,
        canPin: false,
        canFeature: false,
    };

    switch (userRole?.toLowerCase()) {
        case "admin":
            return {
                canEdit: true,
                canDelete: true,
                canModerate: true,
                canPin: true,
                canFeature: true,
            };
        case "moderator":
            return {
                canEdit: true,
                canDelete: true,
                canModerate: true,
                canPin: true,
                canFeature: false,
            };
        case "user":
        default:
            return permissions;
    }
};

export const canEditContent = (contentAuthorId: string, currentUserId: string, userRole?: string) => {
    if (contentAuthorId === currentUserId) return true;
    return getUserPermissions(userRole || "user").canEdit;
};

export const canDeleteContent = (contentAuthorId: string, currentUserId: string, userRole?: string) => {
    if (contentAuthorId === currentUserId) return true;
    return getUserPermissions(userRole || "user").canDelete;
};

export const getAvailableActions = (contentAuthorId: string, currentUserId: string, userRole?: string) => {
    const permissions = getUserPermissions(userRole || "user");
    const isOwner = contentAuthorId === currentUserId;

    return {
        canEdit: isOwner || permissions.canEdit,
        canDelete: isOwner || permissions.canDelete,
        canModerate: permissions.canModerate,
        canPin: permissions.canPin,
        canFeature: permissions.canFeature,
    };
};

export const getRoleColor = (role: string): string => {
    switch (role?.toLowerCase()) {
        case "admin":
            return "text-red-600 bg-red-100";
        case "moderator":
            return "text-blue-600 bg-blue-100";
        case "user":
        default:
            return "text-gray-600 bg-gray-100";
    }
};

export const getRoleDisplayName = (role: string): string => {
    switch (role?.toLowerCase()) {
        case "admin":
            return "Quản trị viên";
        case "moderator":
            return "Điều hành viên";
        case "user":
        default:
            return "Thành viên";
    }
};


