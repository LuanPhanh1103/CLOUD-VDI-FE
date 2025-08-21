import axiosClient from "@/lib/services/axiosClient";
import { ApiResponse, PaginatedResponse, PaginationParams, FilterParams } from "@/types";
import { Permission } from "@/types/permission";
import { PermissionFormData } from "@/lib/validations";

export const permissionService = {
  getPermission: (id: string) =>
    axiosClient.get<ApiResponse<Permission>>(`/permissions/${id}`),

  getPermissions: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<Permission>>(`/permissions`, { params }),

  createPermission: (data: PermissionFormData) =>
    axiosClient.post<ApiResponse<Permission>>(`/permissions`, data),

  updatePermission: (id: string, data: Partial<Permission>) =>
    axiosClient.put<ApiResponse<Permission>>(`/permissions/${id}`, data),

  deletePermission: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/permissions/${id}`),
};



