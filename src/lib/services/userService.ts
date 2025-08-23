import axiosClient from "@/lib/services/axiosClient";
import {
  CreateUserBackendData,
  UpdateUserFormData
} from "@/lib/validations";
import {
  ApiResponse,
  FilterParams,
  PaginatedResponse,
  PaginationParams,
} from "@/types";
import { User } from "@/types/user";

export const userService = {
  // Get single user
  getUser: (id: string) => axiosClient.get<ApiResponse<User>>(`/users/${id}`),

  // Get users with pagination and filters
  getUsers: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<User>>(`/users`, { params }),

  // Search users with search term
  searchUsers: (searchTerm: string, limit: number = 20) =>
    axiosClient.get<PaginatedResponse<User>>(`/users`, {
      params: { search: searchTerm, limit },
    }),

  // Create new user
  createUser: (userData: CreateUserBackendData) =>
    axiosClient.post<ApiResponse<User>>(`/users`, userData),

  // Update user
  updateUser: (id: string, userData: UpdateUserFormData) =>
    axiosClient.put<ApiResponse<User>>(`/users/${id}`, userData),

  // Delete user
  deleteUser: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/users/${id}`),
};
