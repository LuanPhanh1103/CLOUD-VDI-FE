import axiosClient from "@/lib/services/axiosClient";
import { ApiResponse, PaginatedResponse, PaginationParams, FilterParams } from "@/types";
import { User } from "@/types/user";
import { CreateUserFormData } from "@/lib/validations";

export const userService = {
  // Get single user
  getUser: (id: string) => 
    axiosClient.get<ApiResponse<User>>(`/users/${id}`),
  
  // Get users with pagination and filters
  getUsers: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<User>>(`/users`, { params }),
  
  // Search users with search term
  searchUsers: (searchTerm: string, limit: number = 20) =>
    axiosClient.get<PaginatedResponse<User>>(`/users`, { 
      params: { search: searchTerm, limit } 
    }),
  
  // Create new user
  createUser: (userData: CreateUserFormData) =>
    axiosClient.post<ApiResponse<User>>(`/users`, userData),
  
  // Update user
  updateUser: (id: string, userData: Partial<User>) =>
    axiosClient.put<ApiResponse<User>>(`/users/${id}`, userData),
  
  // Delete user
  deleteUser: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/users/${id}`),
  
};
