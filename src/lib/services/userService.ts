import axiosClient from "@/lib/services/axiosClient";
import { ApiResponse, PaginatedResponse, PaginationParams, FilterParams } from "@/types";
import { User } from "@/types/user";

export const userService = {
  // Get single user
  getUser: (id: string) => 
    axiosClient.get<ApiResponse<User>>(`/users/${id}`),
  
  // Get users with pagination and filters
  getUsers: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<User>>(`/users`, { params }),
  
  // Create new user
  createUser: (userData: Omit<User, 'id'>) =>
    axiosClient.post<ApiResponse<User>>(`/users`, userData),
  
  // Update user
  updateUser: (id: string, userData: Partial<User>) =>
    axiosClient.put<ApiResponse<User>>(`/users/${id}`, userData),
  
  // Delete user
  deleteUser: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/users/${id}`),
  
  // Toggle user status (if you want to add status field later)
  toggleUserStatus: (id: string, status: boolean) =>
    axiosClient.patch<ApiResponse<User>>(`/users/${id}/status`, { status }),
  
  // Reset user password
  resetUserPassword: (id: string) =>
    axiosClient.post<ApiResponse<void>>(`/users/${id}/reset-password`),
};
