import { authService } from "@/lib/services/authService";
import { LoginFormData } from "@/lib/validations";
import { AuthUser } from "@/types";
import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  // State
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;

  // Actions
  login: (credentials: LoginFormData) => Promise<void>;
  logout: (showMessage?: boolean) => void;
  setLoading: (loading: boolean) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
  checkAuth: () => Promise<void>;
  setTokens: (accessToken: string) => void;
  clearTokens: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      accessToken: null,

      login: async (credentials: LoginFormData) => {
        try {
          set({ isLoading: true });

          const response = await authService.login({
            username: credentials.username,
            password: credentials.password,
          });

          console.log(response);

          if (response.data.code === 1000 && response.data.result) {
            const {
              token,
              userId,
              username,
              firstName,
              lastName,
              email,
              permissions,
            } = response.data.result;

            set({
              user: {
                userId,
                username,
                firstName,
                lastName,
                email,
                permissions,
              },
              accessToken: token,
              isAuthenticated: true,
              isLoading: false,
            });

            toast.success(`Welcome back, ${username}!`);
          } else {
            const errorMessage = "Login failed";
            throw new Error(errorMessage);
          }
        } catch (error: any) {
          // Handle axios error
          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            "Login failed. Please check your credentials.";

          set({
            isLoading: false,
            isAuthenticated: false,
            user: null,
            accessToken: null,
          });

          toast.error(errorMessage);
          throw error;
        }
      },

      logout: (showMessage: boolean = true) => {
        set({
          user: null,
          isAuthenticated: false,
          accessToken: null,
        });
        if (showMessage) {
          toast.success("You have been logged out successfully");
        }
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      updateUser: (updates: Partial<AuthUser>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },

      checkAuth: async () => {
        try {
          const { accessToken } = get();
          if (accessToken) {
            // Validate token by getting user profile
            const response = await authService.getProfile();
            if (response.data.code === 1000 && response.data.result) {
              set({
                user: response.data.result,
                isAuthenticated: true,
              });
            } else {
              set({
                user: null,
                isAuthenticated: false,
                accessToken: null,
              });
            }
          }
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            accessToken: null,
          });
        }
      },

      setTokens: (accessToken: string) => {
        set({ accessToken });
      },

      clearTokens: () => {
        set({ accessToken: null });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user ? state.user : null,
        isAuthenticated: state.isAuthenticated ? state.isAuthenticated : false,
        accessToken: state.accessToken ? state.accessToken : null,
      }),
    }
  )
);
