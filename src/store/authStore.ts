// store/authStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/api.types";
import Cookies from "js-cookie";

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (user: User, accessToken: string, refreshToken?: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  updateUserAvatar: (avatarUrl: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      refreshToken: null,
      login: (user, accessToken, refreshToken) => {
        set({
          isAuthenticated: true,
          user: user,
          accessToken: accessToken,
          refreshToken: refreshToken || null,
        });
      },
      logout: () => {
        // Cần xóa cả cookie khi logout
        Cookies.remove("auth_token");
        set({
          isAuthenticated: false,
          user: null,
          accessToken: null,
          refreshToken: null,
        });
      },
      updateUser: (userData) => {
        set((state) => {
          if (!state.user) return { user: null };

          const updatedUser = { ...state.user, ...userData };

          // Auto-update fullName if firstName or lastName changed
          if (userData.firstName || userData.lastName) {
            updatedUser.fullName = `${updatedUser.firstName || ''} ${updatedUser.lastName || ''}`.trim();
          }

          return { user: updatedUser };
        });
      },
      updateUserAvatar: (avatarUrl) => {
        set((state) => ({
          user: state.user ? { ...state.user, avatarUrl } : null,
        }));
      },
    }),
    {
      name: "auth-storage",
    }
  )
);
