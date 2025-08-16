// types/api.types.ts

// =========================/**

// GENERIC API WRAPPER TYPES
// These interfaces describe the standard structure of API responses.
// =================================================================

export interface ApiError {
  errorCode: string;
  message: string;
}

/**
 * Describes the standard wrapper for most API responses.
 * `T` is a generic type representing the specific `data` payload.
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: ApiError[] | null;
}

/**
 * Describes the structure for APIs that return paginated lists of data.
 */
export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalRecords: number;
}

// =================================================================
// AUTHENTICATION SPECIFIC TYPES
// These interfaces describe the data models related to authentication.
// =================================================================

/**
 * Describes the detailed user information returned after a successful login.
 */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string; // ISO date string
  avatarUrl: string | null;
  bio: string;
  twoFactorEnabled: boolean;
  avatar: string | null; // Additional avatar field from API
  roles: string[];
}

/**
 * Describes the `data` object within the response of a successful login API call.
 */
export interface AuthData {
  rememberMe: boolean;
  accessToken: string;
  refreshToken: string;
  user: User;
  requiresTwoFactor?: boolean; // Optional flag for 2FA requirement
}

/**
 * Describes the response data from the OTP verification step in forgot password flow.
 */
export interface VerifyResetOtpResponse {
  resetToken: string;
}

/**
 * Describes the request payload for updating user profile via PUT /api/User/me
 * SIMPLIFIED VERSION - removed avatar fields that cause 400 errors
 */
export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO date string
  bio: string;
  twoFactorEnabled: boolean;
  // Removed avatarUrl and avatar fields temporarily
}

// =================================================================
// ADMIN DASHBOARD SPECIFIC TYPES
// These interfaces describe the data models related to admin dashboard.
// =================================================================

/**
 * Describes the key statistics displayed on the admin dashboard.
 */
export interface DashboardKeyStats {
  totalUsers: number;
  newUsersLast7Days: number;
  totalGroups: number;
  totalPosts: number;
}

/**
 * Describes a single data point in the user growth chart.
 */
export interface UserGrowthDataPoint {
  date: string;
  newUserCount: number;
}

/**
 * Describes a recent user entry for the dashboard.
 */
export interface RecentUser {
  userId: string;
  fullName: string;
  createdAt: string;
}

/**
 * Describes a recent group entry for the dashboard.
 */
export interface RecentGroup {
  groupId: string;
  groupName: string;
  createdAt: string;
}

/**
 * Describes the complete dashboard summary data structure.
 */
export interface DashboardSummaryDto {
  keyStats: DashboardKeyStats;
  userGrowthChartData: UserGrowthDataPoint[];
  recentUsers: RecentUser[];
  recentGroups: RecentGroup[];
}
