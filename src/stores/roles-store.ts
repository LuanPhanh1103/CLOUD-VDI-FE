"use client";

import { create } from "zustand";
import { toast } from "sonner";
import { FilterParams } from "@/types";
import { Role } from "@/types/role";
import { roleService } from "@/lib/services/roleService";
import { RoleFormData } from "@/lib/validations";

// Type for updating role with permission names
type UpdateRolePayload = {
  name?: string;
  description?: string;
  permissions?: string[];
};

interface RolesState {
  roles: Role[];
  selectedRole: Role | null;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: FilterParams;

  fetchRoles: (page?: number, limit?: number) => Promise<void>;
  searchRoles: (filters: FilterParams) => Promise<void>;
  searchRolesWithPagination: (filters: FilterParams, page: number, limit: number) => Promise<void>;
  getRoleById: (id: string) => Promise<Role | null>;
  createRole: (data: RoleFormData) => Promise<void>;
  updateRole: (name: string, data: UpdateRolePayload) => Promise<void>;
  deleteRole: (name: string) => Promise<void>;
  setSelectedRole: (role: Role | null) => void;
  setFilters: (filters: FilterParams) => void;
  resetPagination: () => void;
}

export const useRolesStore = create<RolesState>((set, get) => ({
  roles: [],
  selectedRole: null,
  isLoading: false,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  filters: {},

  fetchRoles: async (page = 1, limit = 10) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const { filters } = state;
      const response = await roleService.getRoles({ page, limit, ...filters });
      const result = response.data.result;
      set({
        roles: result.data,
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
        error?.response?.data?.message || error?.message || "Failed to fetch roles";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  searchRoles: async (filters: FilterParams) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await roleService.getRoles({ page: 1, limit: state.pagination.limit, ...filters });
      const result = response.data.result;
      set({
        roles: result.data,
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
        error?.response?.data?.message || error?.message || "Failed to search roles";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  searchRolesWithPagination: async (filters: FilterParams, page: number, limit: number) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await roleService.getRoles({ page, limit, ...filters });
      const result = response.data.result;
      set({
        roles: result.data,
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
        error?.response?.data?.message || error?.message || "Failed to search roles with pagination";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  getRoleById: async (id: string) => {
    const state = get();
    if (state.isLoading) return null;
    
    try {
      set({ isLoading: true });
      const response = await roleService.getRole(id);
      const role = response.data.result;
      set({ selectedRole: role, isLoading: false });
      return role;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to fetch role";
      set({ isLoading: false });
      toast.error(errorMessage);
      return null;
    }
  },

  createRole: async (data: RoleFormData) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await roleService.createRole(data);
      const newRole = response.data.result;
      const { roles } = state;
      set({ roles: [newRole, ...roles], isLoading: false });
      toast.success("Role created successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to create role";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  updateRole: async (name: string, data: UpdateRolePayload) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await roleService.updateRole(name, data);
      const updatedRole = response.data.result;
      const { roles, selectedRole } = state;
      const updatedRoles = roles.map((r) => (r.name === name ? updatedRole : r));
      set({
        roles: updatedRoles,
        selectedRole: selectedRole?.name === name ? updatedRole : selectedRole,
        isLoading: false,
      });
      toast.success("Role updated successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to update role";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteRole: async (name: string) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      await roleService.deleteRole(name);
      const { roles, selectedRole } = state;
      const updatedRoles = roles.filter((r) => r.name !== name);
      set({ 
        roles: updatedRoles, 
        selectedRole: selectedRole?.name === name ? null : selectedRole, 
        isLoading: false 
      });
      toast.success("Role deleted successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to delete role";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  setSelectedRole: (role: Role | null) => set({ selectedRole: role }),
  setFilters: (filters: FilterParams) => set({ filters }),
  resetPagination: () =>
    set({
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    }),
}));



