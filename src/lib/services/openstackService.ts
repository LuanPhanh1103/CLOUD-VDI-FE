import { FlavorResponse } from "@/types/flavor";
import axiosClient from "./axiosClient";

export const openstackService = {
  // Get OpenStack flavors
  getFlavors: () => axiosClient.get<FlavorResponse>("/openstack/flavors"),
  // Get OpenStack volumes (base images)
  getVolumes: (params?: {
    page?: number;
    size?: number;
    project_id?: string;
  }) =>
    axiosClient.get<{
      code: number;
      result: {
        data: Array<{ id: string; name: string }>;
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
      };
    }>("/openstack/volumes", { params: { ...params, project_id: "abc" } }),
  // Delete an OpenStack instance
  deleteInstance: (instanceId: string, userId: string) =>
    axiosClient.delete<{ code: number; message?: string }>(
      `/openstack/${instanceId}`,
      { params: { user_id: userId } }
    ),
  getNoVncUrl: (instanceId: string) =>
    axiosClient.post<{ code: number; result: { url: string } }>(
      `/openstack/noVNC`,
      { instance_id: instanceId }
    ),
};
