import {
  ApiResponse,
  FilterParams,
  PaginatedResponse,
  PaginationParams,
} from "@/types";
import {
  CreateProjectPayload,
  Project,
  ProjectAddMember,
  UpdateProjectPayload,
} from "@/types/project";
import axiosClient from "./axiosClient";

export const projectService = {
  getProject: (id: string) =>
    axiosClient.get<ApiResponse<Project>>(`/projects/${id}`),
  getProjects: (params: PaginationParams & FilterParams) =>
    axiosClient.get<PaginatedResponse<Project>>(`/projects`, { params }),

  createProject: (data: CreateProjectPayload) =>
    axiosClient.post<ApiResponse<Project>>(`/projects`, data),

  updateProject: (id: string, data: UpdateProjectPayload) =>
    axiosClient.put<ApiResponse<Project>>(`/projects/${id}`, data),

  deleteProject: (id: string) =>
    axiosClient.delete<ApiResponse<void>>(`/projects/${id}`),

  addMemberToProject: (id: string, data: ProjectAddMember) =>
    axiosClient.post<ApiResponse<Project>>(`/projects/members`, {
      ...data,
      projectId: id,
    }),

  removeMemberFromProject: (id: string, userId: string) =>
    axiosClient.delete<ApiResponse<void>>(`/projects/${id}/members/${userId}`),

  updateMemberRole: (id: string, userId: string, data: ProjectAddMember) =>
    axiosClient.put<ApiResponse<Project>>(
      `/projects/${id}/members/${userId}`,
      data
    ),
};
