import axiosClient from "@/lib/services/axiosClient";
import { ApiResponse, AuthUser, LoginResponse } from "@/types";
import { LoginFormData } from "../validations";

export const authService = {
  login: (data: LoginFormData) =>
    axiosClient.post<ApiResponse<LoginResponse>>("/auth/login", data),

  getProfile: () => axiosClient.get<ApiResponse<AuthUser>>("/users/my-info"),

  refreshToken: (token: string) =>
    axiosClient.post<ApiResponse<{ token: string }>>("/auth/refresh", {
      token,
    }),
};
