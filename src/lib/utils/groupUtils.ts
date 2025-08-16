import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

export const formatMemberCount = (count: number | undefined | null): string => {
    if (count === undefined || count === null) return "0 thành viên";
    return `${count} thành viên`;
};

export const formatCreationTime = (createdAt: string | undefined | null): string => {
    if (!createdAt) return "Vừa tạo";

    try {
        const date = new Date(createdAt);
        if (isNaN(date.getTime())) {
            return "Vừa tạo";
        }
        return formatDistanceToNow(date, { addSuffix: true, locale: vi });
    } catch (error) {
        console.error('Error formatting creation time:', error);
        return "Vừa tạo";
    }
};

export const getGroupInitials = (groupName: string): string => {
    if (!groupName) return "?";
    return groupName.charAt(0).toUpperCase();
};

export const validateGroupData = (group: any): boolean => {
    return !!(group && group.groupId && group.groupName);
};

