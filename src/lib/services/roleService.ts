import axiosClient from "@/lib/services/axiosClient";
import { ApiResponse, PaginatedResponse, PaginationParams, FilterParams } from "@/types";
import { Role } from "@/types/role";
import { RoleFormData } from "@/lib/validations";

// Type for updating role with permission names
type UpdateRolePayload = {
  name?: string;
  description?: string;
  permissions?: string[];
};

export const roleService = {
  getRole: (id: string) =>
    axiosClient.get<ApiResponse<Role>>(`/roles/${id}`),

  getRoles: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<Role>>(`/roles`, { params }),

  createRole: (data: RoleFormData) => {
    // Send permission names directly as string array
    return axiosClient.post<ApiResponse<Role>>(`/roles`, data);
  },

  updateRole: (id: string, data: UpdateRolePayload) =>
    axiosClient.put<ApiResponse<Role>>(`/roles/${id}`, data),

  deleteRole: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/roles/${id}`),
};



