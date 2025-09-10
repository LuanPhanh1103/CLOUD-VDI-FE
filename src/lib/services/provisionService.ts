import { CreateVirtualDesktopRequest, ProvisionJobResponse, ProvisionJobStatus } from "@/types/provision";
import axiosClient from "./axiosClient";

export const provisionService = {
  // Create virtual desktop - endpoint might need to be adjusted based on actual API
  createVirtualDesktop: (data: CreateVirtualDesktopRequest) =>
    axiosClient.post<ProvisionJobResponse>("/provision", data),

  // Create virtual desktop by type (organization, personal, add-resource)
  createVirtualDesktopByType: (type: string, data: CreateVirtualDesktopRequest) =>
    axiosClient.post<ProvisionJobResponse>(`/provision/${type}`, data),

  // Get provision job status
  getJobStatus: (jobId: string) =>
    axiosClient.get<ProvisionJobStatus>(`/provision/jobs/${jobId}`),
};
