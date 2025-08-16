// types/permissions.types.ts

export type UserRole = "admin" | "moderator" | "user";

export interface ContentItem {
    id: string;
    authorId: string;
    content: string;
    createdAt: string;
    type: "post" | "comment";
}

export interface PermissionConfig {
    canEdit: boolean;
    canDelete: boolean;
    canModerate: boolean;
    canPin: boolean;
    canFeature: boolean;
}







