import { ApiResponse, User, LoginResponse } from "@/types";
import axiosClient from "./axiosClient";

export const authService = {
  login: (data: { username: string; password: string }) =>
    axiosClient.post<ApiResponse<LoginResponse>>("/auth/login", data),

  getProfile: () => axiosClient.get<ApiResponse<User>>("/users/my-info"),
};
