import {
  ApiResponse,
  FilterParams,
  PaginatedResponse,
  PaginationParams,
  VirtualDesktop,
  UpdateVirtualDesktopFormData,
} from "@/types";
import axiosClient from "./axiosClient";

export interface JobDetail {
  id: string;
  jobId: string;
  targetIps: string;
  apps: string;
  winVersion: string;
  linuxVersion: string | null;
  actionType: 'config' | 'install';
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  logPath: string;
  createdAt: string;
  updatedAt: string;
}

export const virtualDesktopService = {
  // Get single virtual desktop
  getVirtualDesktop: (id: string) =>
    axiosClient.get<ApiResponse<VirtualDesktop>>(`/virtualDesktops/${id}`),

  // Get Virtual Desktops Admin with pagination and filters (dùng chung cho cả list và search)
  getVirtualDesktops: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<VirtualDesktop>>(`/virtualDesktops`, { params }),

  // Update virtual desktop
  updateVirtualDesktop: (id: string, userData: UpdateVirtualDesktopFormData) =>
    axiosClient.put<ApiResponse<VirtualDesktop>>(`/virtualDesktops/${id}`, userData),

  // Delete virtual desktop
  deleteVirtualDesktop: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/virtualDesktops/${id}`),

  // Create job for virtual desktop (config or install)
  createJob: (data: {
    targetIps: string[];
    apps: string[];
    winVersion: string;
    linuxVersion: string | null;
    actionType: 'config' | 'install';
    extraVars: Record<string, any>;
  }) =>
    axiosClient.post<ApiResponse<string>>(`/api/jobs`, data),

  // Get job details
  getJobDetail: (jobId: string) =>
    axiosClient.get<ApiResponse<JobDetail>>(`/api/jobs/detail/${jobId}`),

  // Download RDP file
  downloadRdp: (
    params: {
      ipAddress: string;
      port: string | number;
      username?: string;
      fileName?: string;
    }
  ) =>
    axiosClient.get(`/generateRdp/downloadRdp`, {
      params: {
        ipAddress: params.ipAddress,
        port: params.port,
        username: params.username ?? 'Administration',
        // Only send fileName if provided
        ...(params.fileName ? { fileName: params.fileName } : {}),
      },
      responseType: 'blob',
    }),
};
