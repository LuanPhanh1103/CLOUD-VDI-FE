import { authService } from "@/lib/services/authService";
import { LoginFormData } from "@/lib/validations";
import { User } from "@/types";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearAllStores } from "@/lib/store-utils";

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginFormData) => Promise<void>;
  logout: (showMessage?: boolean) => void;
  setLoading: (loading: boolean) => void;
  updateUser: (updates: Partial<User>) => void;
  checkAuth: () => Promise<void>;
  setToken: (token: string) => void;
  clearToken: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginFormData) => {
        const state = get();
        if (state.isLoading) return;
        
        try {
          set({ isLoading: true, error: null });

          const response = await authService.login({
            username: credentials.username,
            password: credentials.password,
          });

          if (response.data.code === 1000 && response.data.result) {
            const { token, ...userData } = response.data.result;

            set({
              user: userData,
              token: token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            toast.success(`Welcome back, ${userData.username}!`);
          } else {
            const errorMessage = "Login failed";
            throw new Error(errorMessage);
          }
        } catch (error: any) {
          const errorMessage =
            error?.response?.data?.message ||
            error?.message ||
            "Login failed. Please check your credentials.";

          set({
            isLoading: false,
            isAuthenticated: false,
            user: null,
            token: null,
            error: errorMessage,
          });

          toast.error(errorMessage);
          throw error;
        }
      },

      logout: (showMessage: boolean = true) => {
        // Clear all stores first to prevent data leakage
        clearAllStores();
        
        set({
          user: null,
          isAuthenticated: false,
          token: null,
          error: null,
        });
        if (showMessage) {
          toast.success("You have been logged out successfully");
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      updateUser: (updates: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },

      checkAuth: async () => {
        const state = get();
        if (state.isLoading) return;
        
        try {
          const { token } = state;
          if (token) {
            set({ isLoading: true });
            
            // Validate token by getting user profile
            const response = await authService.getProfile();
            if (response.data.code === 1000 && response.data.result) {
              set({
                user: response.data.result,
                isAuthenticated: true,
                isLoading: false,
                error: null,
              });
            } else {
              set({
                user: null,
                isAuthenticated: false,
                token: null,
                isLoading: false,
                error: "Authentication failed",
              });
            }
          }
        } catch (error: any) {
          set({
            user: null,
            isAuthenticated: false,
            token: null,
            isLoading: false,
            error: "Authentication failed",
          });
        }
      },

      setToken: (token: string) => {
        set({ token });
      },

      clearToken: () => {
        set({ token: null });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
