"use client";

import { projectService } from "@/lib/services/projectService";
import {
  AddProjectMemberFormData,
  CreateProjectFormData,
  UpdateProjectFormData,
} from "@/lib/validations";
import { FilterParams } from "@/types";
import { Project } from "@/types/project";
import { toast } from "sonner";
import { create } from "zustand";

interface ProjectsState {
  projects: Project[];
  selectedProject: Project | null;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: FilterParams;

  fetchProjects: (page?: number, limit?: number) => Promise<void>;
  searchProjects: (filters: FilterParams) => Promise<void>;
  searchProjectsWithPagination: (filters: FilterParams, page: number, limit: number) => Promise<void>;
  getProjectById: (id: string) => Promise<Project | null>;
  createProject: (data: CreateProjectFormData) => Promise<Project>;
  updateProject: (id: string, data: UpdateProjectFormData) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  addMember: (id: string, data: AddProjectMemberFormData) => Promise<Project>;
  removeMember: (id: string, userId: string) => Promise<void>;
  setSelectedProject: (project: Project | null) => void;
  setFilters: (filters: FilterParams) => void;
}

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  selectedProject: null,
  isLoading: false,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  filters: {},

  fetchProjects: async (page = 1, limit = 10) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const { filters } = state;
      const response = await projectService.getProjects({
        page,
        limit,
        ...filters,
      });
      const result = response.data.result;
      set({
        projects: result.data,
        pagination: {
          page: result.page,
          limit: result.size,
          total: result.totalElements,
          totalPages: result.totalPages,
        },
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to fetch projects";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  searchProjects: async (filters: FilterParams) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await projectService.getProjects({
        page: 1,
        limit: state.pagination.limit,
        ...filters,
      });
      const result = response.data.result;
      set({
        projects: result.data,
        pagination: {
          page: result.page,
          limit: result.size,
          total: result.totalElements,
          totalPages: result.totalPages,
        },
        filters,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to search projects";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  searchProjectsWithPagination: async (filters: FilterParams, page: number, limit: number) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await projectService.getProjects({
        page,
        limit,
        ...filters,
      });
      const result = response.data.result;
      set({
        projects: result.data,
        pagination: {
          page: result.page,
          limit: result.size,
          total: result.totalElements,
          totalPages: result.totalPages,
        },
        filters,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to search projects with pagination";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  getProjectById: async (id: string) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return null;
    
    try {
      set({ isLoading: true });
      const response = await projectService.getProject(id);
      const project = response.data.result;
      set({ selectedProject: project, isLoading: false });
      return project;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to fetch project";
      set({ isLoading: false });
      toast.error(errorMessage);
      return null;
    }
  },

  createProject: async (data: CreateProjectFormData) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await projectService.createProject(data);
      const newProject = response.data.result;
      const { projects } = state;
      set({ projects: [newProject, ...projects], isLoading: false });
      toast.success("Project created successfully");
      return newProject;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to create project";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateProject: async (id: string, data: UpdateProjectFormData) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await projectService.updateProject(id, data);
      const updatedProject = response.data.result;
      const { projects, selectedProject } = state;
      set({
        projects: projects.map((p) => (p.id === id ? updatedProject : p)),
        selectedProject:
          selectedProject?.id === id ? updatedProject : selectedProject,
        isLoading: false,
      });
      toast.success("Project updated successfully");
      return updatedProject;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to update project";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteProject: async (id: string) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      await projectService.deleteProject(id);
      const { projects, selectedProject } = state;
      set({
        projects: projects.filter((p) => p.id !== id),
        selectedProject: selectedProject?.id === id ? null : selectedProject,
        isLoading: false,
      });
      toast.success("Project deleted successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to delete project";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  addMember: async (id: string, data: AddProjectMemberFormData) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await projectService.addMemberToProject(id, data);
      const updated = response.data.result;
      toast.success("Member added to project");
      return updated;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to add member";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  removeMember: async (id: string, userId: string) => {
    const state = get();
    // Prevent duplicate API calls if already loading
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      await projectService.removeMemberFromProject(id, userId);
      // Refresh project details
      const current = await get().getProjectById(id);
      const { projects } = state;
      if (current) {
        set({
          projects: projects.map((p) => (p.id === id ? current : p)),
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
      toast.success("Member removed from project");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to remove member";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  setSelectedProject: (project: Project | null) => {
    set({ selectedProject: project });
  },

  setFilters: (filters: FilterParams) => {
    set({ filters });
  },
}));
