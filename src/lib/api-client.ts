// lib/api-client.ts
import axios from "axios";
import Cookies from "js-cookie";
import { LoginFormData, RegisterFormData } from "./schemas/auth.schema";
import {
  ApiResponse,
  VerifyResetOtpResponse,
  DashboardSummaryDto,
  UpdateProfileRequest,
  User,
} from "@/types/api.types";
import { AuthData } from "@/types/api.types";
import { useAuthStore } from "@/store/authStore";

// Disable SSL certificate validation for development
// if (process.env.NODE_ENV === "development") {
//   process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
// }

const apiClient = axios.create({
  baseURL: "https://localhost:7007/api",
});

// Request Interceptor: Tự động gắn AccessToken vào mỗi request
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken && config.headers) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Xử lý khi AccessToken hết hạn
apiClient.interceptors.response.use(
  (response) => response, // Trả về response nếu không có lỗi
  async (error: Error | any) => {
    const originalRequest = error.config;
    const authStore = useAuthStore.getState();

    // Chỉ xử lý lỗi 401 và khi request đó chưa phải là request thử lại
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._isRetry
    ) {
      originalRequest._isRetry = true; // Đánh dấu là đã thử lại

      try {
        const refreshToken = authStore.refreshToken;
        if (!refreshToken) {
          authStore.logout();
          return Promise.reject(error);
        }

        // Gọi API để làm mới token
        const response = await axios.post<ApiResponse<AuthData>>(
          "https://localhost:7007/api/Auth/refresh-token",
          { token: refreshToken }
        );

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          response.data.data;

        // Cập nhật token mới vào store và cookie
        authStore.login(
          response.data.data.user,
          newAccessToken,
          newRefreshToken
        );
        Cookies.set("auth_token", newAccessToken);

        // Cập nhật header của request gốc và thực hiện lại nó
        originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Nếu refresh token thất bại, đăng xuất người dùng
        authStore.logout();
        window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

// ... hàm loginUser ...
export const loginUser = async (
  data: LoginFormData
): Promise<ApiResponse<AuthData>> => {
  const response = await apiClient.post<ApiResponse<AuthData>>(
    "/Auth/login",
    data
  );
  return response.data; // BE
};

// Hàm Đăng ký
export const registerUser = async (data: RegisterFormData) => {
  const response = await apiClient.post<ApiResponse<string>>("/Auth/register", {
    ...data,
    dateOfBirth: data.dateOfBirth.toISOString(),
  });
  return response.data;
};
// link Confirm Email
export const confirmEmail = async ({
  userId,
  token,
}: {
  userId: string;
  token: string;
}) => {
  const response = await apiClient.get<ApiResponse<string>>(
    `/Auth/confirm-email?userId=${userId}&token=${token}`
  );
  return response.data;
};
// link Resend Email
export const resendConfirmationEmail = async (email: string) => {
  // Gửi email dưới dạng raw string theo API spec
  const response = await apiClient.post<ApiResponse<string>>(
    "/Auth/resend-confirmation",
    JSON.stringify(email),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  return response.data;
};


// Refresh Token
export const refreshToken = async (token: string) => {
  const response = await apiClient.post<ApiResponse<AuthData>>(
    "/Auth/refresh-token",
    { token }
  );
  return response.data;
};

// Revoke Token
export const revokeToken = async (token: string) => {
  const response = await apiClient.post<ApiResponse<string>>(
    "/Auth/revoke-token",
    { token }
  );
  return response.data;
};

// hàm logout
export const logoutUser = async (refreshToken: string) => {
  const response = await apiClient.post<ApiResponse<object>>("/Auth/logout", {
    refreshToken,
  });
  return response.data;
};

// ===============================
// FORGOT PASSWORD API FUNCTIONS
// ===============================

// Step 1: Request Password Reset OTP
export const forgotPassword = async (email: string) => {
  const response = await apiClient.post<ApiResponse<object>>(
    "/Auth/forgot-password",
    { email }
  );
  return response.data;
};

// Step 2: Verify OTP
export const verifyResetOtp = async (data: { email: string; otp: string }) => {
  const response = await apiClient.post<ApiResponse<VerifyResetOtpResponse>>(
    "/Auth/verify-reset-otp",
    data
  );
  return response.data;
};

// Step 3: Reset Password
export const resetPassword = async (data: {
  email: string;
  resetToken: string;
  newPassword: string;
}) => {
  const response = await apiClient.post<ApiResponse<object>>(
    "/Auth/reset-password",
    data
  );
  return response.data;
};

// Change Password - theo API documentation
export const changePassword = async (data: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}) => {
  console.log('=== CHANGE PASSWORD API CALL ===');
  console.log('API endpoint: PUT /User/password');

  // Request data theo API documentation
  const requestData = {
    currentPassword: data.currentPassword,
    newPassword: data.newPassword,
    confirmNewPassword: data.confirmNewPassword,
  };

  console.log('Request data:', {
    currentPassword: '[hidden]',
    newPassword: '[hidden]',
    confirmNewPassword: '[hidden]'
  });

  // Debug authentication
  const authStore = useAuthStore.getState();
  console.log('Auth debug:', {
    isAuthenticated: authStore.isAuthenticated,
    hasAccessToken: !!authStore.accessToken,
    accessTokenLength: authStore.accessToken?.length,
    user: authStore.user ? { id: authStore.user.id, email: authStore.user.email } : null
  });

  try {
    const response = await apiClient.put<ApiResponse<object>>(
      "/User/password",
      requestData,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      }
    );

    console.log('=== CHANGE PASSWORD RESPONSE ===');
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);

    return response.data;
  } catch (error: unknown) {
    console.error('=== CHANGE PASSWORD ERROR ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error code:', (error as any)?.code);
    console.error('Error response:', {
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      data: (error as any)?.response?.data,
      headers: (error as any)?.response?.headers
    });

    // Enhanced error handling for better user experience
    if ((error as any)?.response?.status === 400) {
      throw new Error('Mật khẩu hiện tại không đúng hoặc dữ liệu không hợp lệ');
    } else if ((error as any)?.response?.status === 401) {
      throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    } else if ((error as any)?.response?.status === 422) {
      const responseData = (error as any)?.response?.data;
      if (responseData?.message) {
        throw new Error(responseData.message);
      }
      throw new Error('Dữ liệu không hợp lệ, vui lòng kiểm tra lại');
    } else {
      throw new Error('Có lỗi xảy ra khi đổi mật khẩu, vui lòng thử lại');
    }
  }
};

// ===============================
// TWO-FACTOR AUTHENTICATION (2FA) API FUNCTIONS
// ===============================

// Send 2FA Code to Email
export const send2FACode = async (email?: string) => {
  console.log('=== SEND 2FA CODE API CALL ===');
  console.log('API endpoint: POST /Auth/send-2fa-code');

  // Get email from auth store if not provided
  const authStore = useAuthStore.getState();
  const userEmail = email || authStore.user?.email;

  if (!userEmail) {
    throw new Error("Không tìm thấy email người dùng");
  }

  console.log('Sending 2FA code to:', userEmail);

  try {
    const response = await apiClient.post<ApiResponse<object>>(
      "/Auth/send-2fa-code",
      JSON.stringify(userEmail), // Send as JSON string
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    console.log('=== SEND 2FA CODE RESPONSE ===');
    console.log('Response:', response.data);
    return response.data;

  } catch (error: unknown) {
    console.error('=== SEND 2FA CODE ERROR ===');
    console.error('Error:', error);

    if ((error as any)?.response?.status === 400) {
      throw new Error('Email không hợp lệ hoặc tài khoản chưa kích hoạt 2FA');
    } else if ((error as any)?.response?.status === 404) {
      throw new Error('Không tìm thấy tài khoản với email này');
    } else {
      throw new Error('Không thể gửi mã 2FA, vui lòng thử lại sau');
    }
  }
};

// Verify 2FA OTP
export const verify2FA = async (data: {
  email: string;
  code: string;
  rememberMe: boolean;
}) => {
  console.log('=== VERIFY 2FA CODE API CALL ===');
  console.log('API endpoint: POST /Auth/verify-2fa');
  console.log('Email:', data.email);
  console.log('Code:', '[hidden]');
  console.log('Remember me:', data.rememberMe);

  try {
    const response = await apiClient.post<ApiResponse<AuthData>>(
      "/Auth/verify-2fa",
      data,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );

    console.log('=== VERIFY 2FA RESPONSE ===');
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);
    return response.data;

  } catch (error: unknown) {
    console.error('=== VERIFY 2FA ERROR ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error response:', {
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      data: (error as any)?.response?.data,
      headers: (error as any)?.response?.headers
    });

    // Enhanced error handling
    if ((error as any)?.response?.status === 400) {
      const responseData = (error as any)?.response?.data;
      const message = responseData?.message || responseData?.errors?.[0]?.message || 'Mã 2FA không chính xác hoặc đã hết hạn';
      throw new Error(message);
    } else if ((error as any)?.response?.status === 404) {
      throw new Error('Không tìm thấy phiên xác thực 2FA. Vui lòng đăng nhập lại.');
    } else if ((error as any)?.response?.status === 422) {
      const responseData = (error as any)?.response?.data;
      const message = responseData?.message || 'Dữ liệu không hợp lệ';
      throw new Error(message);
    } else {
      throw new Error('Xác thực 2FA thất bại, vui lòng thử lại');
    }
  }
};

// Enable/Disable 2FA
export const toggle2FA = async (enable: boolean) => {
  console.log('=== TOGGLE 2FA API CALL ===');
  console.log('Action:', enable ? 'Enable' : 'Disable');

  try {
    // Update user profile with twoFactorEnabled
    const authStore = useAuthStore.getState();
    const user = authStore.user;

    if (!user) {
      throw new Error("Không tìm thấy thông tin người dùng");
    }

    const response = await updateUserProfile({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      dateOfBirth: user.dateOfBirth || new Date().toISOString(),
      bio: user.bio || "",
      twoFactorEnabled: enable
    });

    console.log('=== TOGGLE 2FA RESPONSE ===');
    console.log('Response:', response);
    return response;

  } catch (error: unknown) {
    console.error('=== TOGGLE 2FA ERROR ===');
    console.error('Error:', error);
    throw error;
  }
};

// ===============================
// ADMIN DASHBOARD API FUNCTIONS
// ===============================

// Get Dashboard Summary
export const getDashboardSummary = async () => {
  const response = await apiClient.get<ApiResponse<DashboardSummaryDto>>(
    "/admin/dashboard/summary"
  );
  return response.data;
};

// ===============================
// USER PROFILE API FUNCTIONS
// ===============================

// Update User Profile
export const updateUserProfile = async (data: UpdateProfileRequest) => {
  try {
    // SIMPLIFIED REQUEST - only send required fields first
    const requestData = {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      dateOfBirth: typeof data.dateOfBirth === 'string'
        ? data.dateOfBirth
        : new Date(data.dateOfBirth).toISOString(),
      bio: data.bio?.trim() || "",
      twoFactorEnabled: !!data.twoFactorEnabled
    };

    console.log('=== API CLIENT: updateUserProfile (SIMPLIFIED) ===');
    console.log('Original data:', data);
    console.log('Simplified request data:', requestData);
    console.log('API endpoint: PUT /User/me');
    console.log('Request size:', JSON.stringify(requestData).length, 'characters');

    // Check authentication
    const authStore = useAuthStore.getState();
    console.log('Auth check - isAuthenticated:', authStore.isAuthenticated);
    console.log('Auth check - has accessToken:', !!authStore.accessToken);

    // Log request headers that will be sent
    console.log('Request headers will include Authorization:', !!authStore.accessToken);

    const response = await apiClient.put<ApiResponse<User>>(
      "/User/me",
      requestData,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      }
    );

    console.log('=== API RESPONSE RECEIVED ===');
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    console.log('Response data:', response.data);

    return response.data;
  } catch (error: unknown) {
    console.error('=== API CLIENT ERROR (DETAILED) ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
    console.error('Error code:', (error as any)?.code);
    console.error('Error config:', {
      url: (error as any)?.config?.url,
      method: (error as any)?.config?.method,
      data: (error as any)?.config?.data,
      headers: (error as any)?.config?.headers
    });
    console.error('Error response:', {
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      data: (error as any)?.response?.data,
      headers: (error as any)?.response?.headers
    });
    console.error('Full error object:', error);
    throw error;
  }
};

// Upload User Avatar
export const uploadUserAvatar = async (file: File) => {
  try {
    console.log('=== UPLOAD USER AVATAR API CALL ===');
    console.log('File details:', {
      name: file.name,
      size: file.size,
      type: file.type
    });

    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ApiResponse<User>>(
      "/User/avatar",
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000 // 30 seconds timeout for file upload
      }
    );

    console.log('Avatar upload response:', response.data);

    // Handle empty response case
    if (response.status === 200) {
      if (!response.data || Object.keys(response.data).length === 0) {
        console.log('Empty response detected, fetching updated user data...');
        // Fetch updated user data
        const userResponse = await apiClient.get<ApiResponse<User>>("/User/me");
        if (userResponse.data.success && userResponse.data.data) {
          return {
            success: true,
            data: userResponse.data.data,
            message: 'Avatar uploaded successfully'
          };
        }
      }

      if (response.data.success !== false) {
        return response.data;
      }
    }

    throw new Error(response.data?.message || 'Avatar upload failed');

  } catch (error: unknown) {
    console.error('Avatar upload error:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Avatar upload failed');
  }
};

// ===============================
// GROUPS API FUNCTIONS
// ===============================

// Get group invitations
export const getGroupInvitations = async () => {
  const response = await apiClient.get('/Groups/group-invitations');
  return response.data;
};

// Respond to group invitation
export const respondToInvitation = async (invitationId: string, accept: boolean) => {
  const response = await apiClient.post(`/Groups/group-invitations/${invitationId}/respond`, {
    accept
  });
  return response.data;
};

// Get public groups
export const getPublicGroups = async (params?: {
  searchTerm?: string;
  pageNumber?: number;
  pageSize?: number;
}) => {
  const response = await apiClient.get('/Groups/public', { params });
  return response.data;
};

// Get group details
export const getGroupDetails = async (groupId: string, searchTerm?: string) => {
  const params = searchTerm ? { searchTerm } : {};
  const response = await apiClient.get(`/Groups/${groupId}`, { params });
  return response.data;
};

// Create new group
export const createGroup = async (data: {
  groupName: string;
  description: string;
  groupType: number;
}) => {
  const response = await apiClient.post('/Groups', data);
  return response.data;
};

// Join group
export const joinGroup = async (groupId: string) => {
  const response = await apiClient.post(`/Groups/${groupId}/join`);
  return response.data;
};

// Get group members
export const getGroupMembers = async (groupId: string, params?: {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
}) => {
  const response = await apiClient.get(`/Groups/${groupId}/members`, { params });
  return response.data;
};

// Get invite candidates
export const getInviteCandidates = async (groupId: string, searchTerm?: string) => {
  const params = searchTerm ? { searchTerm } : {};
  const response = await apiClient.get(`/Groups/${groupId}/invite-candidates`, { params });
  return response.data;
};

// Send group invitations
export const sendGroupInvitations = async (groupId: string, invitedUserIds: string[]) => {
  const response = await apiClient.post(`/Groups/${groupId}/invitations`, {
    invitedUserIds
  });
  return response.data;
};

// Create invite link
export const createInviteLink = async (groupId: string, data: {
  expiresInHours: number;
  maxUses: number;
}) => {
  const response = await apiClient.post(`/Groups/${groupId}/invite-links`, data);
  return response.data;
};

// Manage group member
export const manageGroupMember = async (groupId: string, memberId: string, action: string) => {
  const response = await apiClient.post(`/Groups/${groupId}/members/${memberId}/manage`, {
    action
  });
  return response.data;
};

// Leave group
export const leaveGroup = async (groupId: string) => {
  const response = await apiClient.post(`/Groups/${groupId}/leave`);
  return response.data;
};

// Transfer admin and leave
export const transferAdminAndLeave = async (groupId: string, newAdminUserId: string) => {
  const response = await apiClient.post(`/Groups/${groupId}/transfer-and-leave`, {
    newAdminUserId
  });
  return response.data;
};

// ===============================
// POSTS API FUNCTIONS
// ===============================

// Get group posts
export const getGroupPosts = async (groupId: string, params?: {
  searchTerm?: string;
  authorId?: string;
  pageNumber?: number;
  pageSize?: number;
}) => {
  const response = await apiClient.get(`/Groups/${groupId}/posts`, { params });
  return response.data;
};

// Create new post
export const createGroupPost = async (groupId: string, data: {
  title: string;
  contentMarkdown: string;
  attachmentFileIds?: number[];
}) => {
  try {
    console.log('🚀 Creating group post...');
    console.log('📋 Group ID:', groupId);
    console.log('📝 Post data:', data);
    console.log('🔗 API URL:', `/Groups/${groupId}/posts`);

    const response = await apiClient.post(`/Groups/${groupId}/posts`, data, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('✅ Post created successfully:', response.data);
    return response.data;
  } catch (error: unknown) {
    console.error('❌ Create group post error:');
    console.error('🔍 Group ID:', groupId);
    console.error('📝 Data sent:', data);
    console.error('🌐 Full error:', error);
    console.error('📱 Response:', (error as any)?.response?.data);
    console.error('📊 Status:', (error as any)?.response?.status);
    console.error('🔗 URL:', (error as any)?.config?.url);
    throw error;
  }
};

// Like/unlike post
export const togglePostLike = async (postId: string) => {
  const response = await apiClient.post(`/Posts/${postId}/like`);
  return response.data;
};

// Get post details
export const getPostDetails = async (postId: string) => {
  const response = await apiClient.get(`/Posts/${postId}`);
  return response.data;
};

// Add comment to post
export const addPostComment = async (postId: string, data: {
  content: string;
  parentCommentId?: number;
}) => {
  const response = await apiClient.post(`/Posts/${postId}/comments`, {
    content: data.content,
    parentCommentId: data.parentCommentId || 0
  });
  return response.data;
};

// Update group
export const updateGroup = async (groupId: string, data: {
  groupName: string;
  description: string;
  groupType: number;
  settings?: any;
}) => {
  const response = await apiClient.put(`/Groups/${groupId}`, data);
  return response.data;
};

// Delete group
export const deleteGroup = async (groupId: string) => {
  const response = await apiClient.delete(`/Groups/${groupId}`);
  return response.data;
};

// ===============================
// FILES API FUNCTIONS
// ===============================

// Upload single file
export const uploadFile = async (file: File, conversationId?: string) => {
  try {
    // Validate file before upload
    if (!file) {
      throw new Error('Không có file để upload');
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new Error(`File quá lớn. Kích thước tối đa: ${maxSize / 1024 / 1024}MB`);
    }

    // Check file type
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo',
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain', 'text/csv'
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`Loại file không được hỗ trợ: ${file.type}`);
    }

    const formData = new FormData();
    formData.append('file', file);

    if (conversationId) {
      formData.append('conversationId', conversationId);
    }

    console.log('🚀 Uploading file...');
    console.log('📎 File name:', file.name);
    console.log('📏 File size:', `${(file.size / 1024 / 1024).toFixed(2)}MB`);
    console.log('🗂️ File type:', file.type);
    console.log('💬 Conversation ID:', conversationId);

    // Check authentication
    const authStore = useAuthStore.getState();
    console.log('🔐 Auth check:', {
      isAuthenticated: authStore.isAuthenticated,
      hasToken: !!authStore.accessToken,
      tokenLength: authStore.accessToken?.length
    });

    const response = await apiClient.post('/Files', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 seconds for large files
    });

    console.log('✅ File uploaded successfully:');
    console.log('📄 Response status:', response.status);
    console.log('📋 Response data:', response.data);
    return response.data;

  } catch (error: unknown) {
    console.error('❌ File upload error:');
    console.error('📁 File:', file?.name || 'Unknown');
    console.error('📏 Size:', file?.size ? `${(file.size / 1024 / 1024).toFixed(2)}MB` : 'Unknown');
    console.error('🗂️ Type:', file?.type || 'Unknown');
    console.error('🌐 Full error:', error);

    if ((error as any)?.response) {
      console.error('📱 Response data:', (error as any).response.data);
      console.error('📊 Response status:', (error as any).response.status);
      console.error('📋 Response headers:', (error as any).response.headers);
    }

    // Enhanced error handling
    if ((error as any)?.response?.status === 400) {
      const responseData = (error as any)?.response?.data;
      if (responseData?.message) {
        throw new Error(responseData.message);
      } else if (responseData?.errors) {
        const errorMsg = responseData.errors.map((err: any) => err.message || err).join(', ');
        throw new Error(errorMsg);
      } else {
        throw new Error('File upload failed: Dữ liệu không hợp lệ hoặc file không được hỗ trợ');
      }
    } else if ((error as any)?.response?.status === 401) {
      throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    } else if ((error as any)?.response?.status === 413) {
      throw new Error('File quá lớn, vui lòng chọn file nhỏ hơn');
    } else if ((error as any)?.response?.status === 415) {
      throw new Error('Loại file không được hỗ trợ');
    } else if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('Upload file thất bại, vui lòng thử lại');
    }
  }
};

// Upload multiple files for conversation
export const uploadConversationFiles = async (files: File[], conversationId: string) => {
  try {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('files', file);
    });

    console.log('🚀 Uploading conversation files...');
    console.log('📎 Number of files:', files.length);
    console.log('💬 Conversation ID:', conversationId);
    console.log('📝 File names:', files.map(f => f.name));

    const response = await apiClient.post(`/Files/conversations/${conversationId}/files`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 seconds for multiple files
    });

    console.log('✅ Conversation files uploaded successfully:', response.data);
    return response.data;
  } catch (error: unknown) {
    console.error('❌ Conversation files upload error:');
    console.error('📁 Files:', files.map(f => f.name));
    console.error('💬 Conversation ID:', conversationId);
    console.error('🌐 Full error:', error);
    console.error('📱 Response:', (error as any)?.response?.data);
    console.error('📊 Status:', (error as any)?.response?.status);
    throw error;
  }
};

// Get file info
export const getFileInfo = async (fileId: string) => {
  try {
    const response = await apiClient.get(`/Files/${fileId}`);
    return response.data;
  } catch (error: unknown) {
    console.error('❌ Get file info error:', error);
    throw error;
  }
};

// Download file
export const downloadFile = async (fileId: string, fileName: string) => {
  try {
    const response = await apiClient.get(`/Files/${fileId}/download`, {
      responseType: 'blob',
    });

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data as BlobPart]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return response.data;
  } catch (error: unknown) {
    console.error('❌ Download file error:', error);
    throw error;
  }
};

// Delete file
export const deleteFile = async (fileId: string) => {
  try {
    const response = await apiClient.delete(`/Files/${fileId}`);
    return response.data;
  } catch (error: unknown) {
    console.error('❌ Delete file error:', error);
    throw error;
  }
};
