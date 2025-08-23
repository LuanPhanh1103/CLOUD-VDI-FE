import {
  ApiResponse,
  FilterParams,
  PaginatedResponse,
  PaginationParams,
  VirtualDesktop,
  UpdateVirtualDesktopFormData,
} from "@/types";
import axiosClient from "./axiosClient";

export const virtualDesktopService = {
  // Get single virtual desktop
  getVirtualDesktop: (id: string) =>
    axiosClient.get<ApiResponse<VirtualDesktop>>(`/virtualDesktops/${id}`),

  // Get virtual desktops with pagination and filters (dùng chung cho cả list và search)
  getVirtualDesktops: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<VirtualDesktop>>(`/virtualDesktops/resolve`, { params }),

  // Update virtual desktop
  updateVirtualDesktop: (id: string, userData: UpdateVirtualDesktopFormData) =>
    axiosClient.put<ApiResponse<VirtualDesktop>>(`/virtualDesktops/${id}`, userData),

  // Delete virtual desktop
  deleteVirtualDesktop: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/virtualDesktops/${id}`),
};
