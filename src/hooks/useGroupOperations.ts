import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { groupService, GroupResponse, GroupListResponse } from '@/services/groupService';
import { CreateGroupData, InviteCandidate, InviteCandidatesResponse, InviteUsersResponse, InviteLinkResponse } from '@/types/group';
import { toast } from 'sonner';

export const useGroupOperations = () => {
    const { accessToken, isAuthenticated } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);

    const handleApiError = useCallback((error: any, operation: string) => {
        console.error(`Error ${operation}:`, error);

        let errorMessage = error.message || `Có lỗi xảy ra khi ${operation}. Vui lòng thử lại!`;

        if (error.message?.includes('401')) {
            errorMessage = "Bạn cần đăng nhập để thực hiện hành động này. Vui lòng kiểm tra lại token xác thực.";
        } else if (error.message?.includes('403')) {
            errorMessage = "Bạn không có quyền thực hiện hành động này. Vui lòng kiểm tra lại quyền truy cập.";
        } else if (error.message?.includes('400')) {
            errorMessage = "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại thông tin.";
        } else if (error.message?.includes('404')) {
            errorMessage = "Không tìm thấy dữ liệu yêu cầu.";
        } else if (error.message?.includes('500')) {
            errorMessage = "Lỗi server. Vui lòng thử lại sau.";
        }

        toast.error(errorMessage);
        return errorMessage;
    }, []);

    const createGroup = useCallback(async (formData: CreateGroupData): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để tạo nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Auth status:', { isAuthenticated, hasToken: !!accessToken });
            console.log('Using accessToken from useAuthStore');

            const result = await groupService.createGroup(formData, accessToken);

            console.log('Group created successfully:', result);

            const groupName = result.data?.groupName || formData.groupName;
            const groupId = result.data?.groupId;

            toast.success("Tạo nhóm thành công!", {
                description: `Nhóm "${groupName}" đã được tạo và bạn có thể bắt đầu mời thành viên.`
            });

            if (groupId) {
                console.log('New group ID:', groupId);
            }

            return result;
        } catch (error: any) {
            handleApiError(error, 'tạo nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const getGroups = useCallback(async (): Promise<GroupResponse[] | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Fetching groups from API...');
            const result = await groupService.getGroups(accessToken);
            console.log('Groups fetched successfully:', result);

            // Return the result directly as it's already in the correct format
            return result;
        } catch (error: any) {
            handleApiError(error, 'lấy danh sách nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const getGroupById = useCallback(async (groupId: string): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Fetching group details from API...');
            const result = await groupService.getGroupById(groupId, accessToken);
            console.log('Group details fetched successfully:', result);
            return result;
        } catch (error: any) {
            handleApiError(error, 'lấy thông tin nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const updateGroup = useCallback(async (groupId: string, formData: Partial<CreateGroupData>): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để cập nhật nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            const result = await groupService.updateGroup(groupId, formData, accessToken);

            toast.success("Cập nhật nhóm thành công!");
            return result;
        } catch (error: any) {
            handleApiError(error, 'cập nhật nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const deleteGroup = useCallback(async (groupId: string): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để xóa nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            const result = await groupService.deleteGroup(groupId, accessToken);

            toast.success("Xóa nhóm thành công!");
            return result;
        } catch (error: any) {
            handleApiError(error, 'xóa nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const joinGroup = useCallback(async (groupId: string): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để tham gia nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            const result = await groupService.joinGroup(groupId, accessToken);

            toast.success("Tham gia nhóm thành công!");
            return result;
        } catch (error: any) {
            handleApiError(error, 'tham gia nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const leaveGroup = useCallback(async (groupId: string): Promise<GroupResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để rời nhóm.");
            return null;
        }

        setIsLoading(true);
        try {
            const result = await groupService.leaveGroup(groupId, accessToken);

            toast.success("Rời nhóm thành công!");
            return result;
        } catch (error: any) {
            handleApiError(error, 'rời nhóm');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const getInviteCandidates = useCallback(async (groupId: string, searchTerm: string): Promise<InviteCandidate[] | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để tìm kiếm người dùng.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Searching invite candidates for group:', groupId, 'with term:', searchTerm);
            const result = await groupService.getInviteCandidates(groupId, accessToken);
            console.log('Invite candidates fetched successfully:', result);

            if (result.success && result.data) {
                return result.data;
            }
            return [];
        } catch (error: any) {
            handleApiError(error, 'tìm kiếm người dùng');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const inviteUsersToGroup = useCallback(async (groupId: string, userIds: string[]): Promise<InviteUsersResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để mời thành viên.");
            return null;
        }

        if (!userIds.length) {
            toast.error("Vui lòng chọn ít nhất một người dùng để mời.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Inviting users to group:', groupId, 'userIds:', userIds);
            const result = await groupService.inviteUsers(groupId, userIds, accessToken);
            console.log('Users invited successfully:', result);

            if (result.success) {
                toast.success(result.message || `Đã gửi lời mời thành công cho ${userIds.length} người dùng!`);
            } else {
                toast.error(result.message || "Có lỗi xảy ra khi gửi lời mời");
            }

            return result;
        } catch (error: any) {
            handleApiError(error, 'mời thành viên');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const createInviteLink = useCallback(async (groupId: string): Promise<InviteLinkResponse | null> => {
        if (!isAuthenticated || !accessToken) {
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để tạo liên kết mời.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('Creating invite link for group:', groupId);
            const result = await groupService.createInviteLink(groupId, { expiresInHours: 24, maxUses: 10 }, accessToken);
            console.log('Invite link created successfully:', result);

            if (result.success) {
                toast.success("Tạo liên kết mời thành công!", {
                    description: `Liên kết mời đã được tạo. Bạn có thể chia sẻ liên kết này với người dùng.`
                });
                return result;
            } else {
                toast.error(result.message || "Có lỗi xảy ra khi tạo liên kết mời.");
                return null;
            }
        } catch (error: any) {
            handleApiError(error, 'tạo liên kết mời');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    const getPublicGroups = useCallback(async (searchTerm?: string, pageNumber: number = 1, pageSize: number = 20): Promise<GroupListResponse | null> => {
        console.log('useGroupOperations: getPublicGroups called', { searchTerm, pageNumber, pageSize, isAuthenticated, hasToken: !!accessToken });

        if (!isAuthenticated || !accessToken) {
            console.log('useGroupOperations: Not authenticated or no token');
            toast.error("Bạn chưa đăng nhập. Vui lòng đăng nhập để xem nhóm công khai.");
            return null;
        }

        setIsLoading(true);
        try {
            console.log('useGroupOperations: Fetching public groups from API...');
            const result = await groupService.getPublicGroups(accessToken);
            console.log('useGroupOperations: Public groups fetched successfully:', result);
            return result;
        } catch (error: any) {
            console.error('useGroupOperations: Error fetching public groups:', error);
            handleApiError(error, 'lấy danh sách nhóm công khai');
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, accessToken, handleApiError]);

    return {
        isLoading,
        isAuthenticated,
        createGroup,
        getGroups,
        getGroupById,
        updateGroup,
        deleteGroup,
        joinGroup,
        leaveGroup,
        getInviteCandidates,
        inviteUsersToGroup: inviteUsersToGroup,
        createInviteLink,
        getPublicGroups,
    };
};
