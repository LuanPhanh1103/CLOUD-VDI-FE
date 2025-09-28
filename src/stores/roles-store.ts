"use client";

import { create } from "zustand";
import { toast } from "sonner";
import { FilterParams } from "@/types";
import { Role } from "@/types/role";
import { roleService } from "@/lib/services/roleService";
import { RoleFormData } from "@/lib/validations";
import { deepEqual } from "@/lib/utils";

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

  fetchData: (page?: number, limit?: number, filters?: FilterParams) => Promise<void>;
  getRoleById: (id: string) => Promise<Role | null>;
  createRole: (data: RoleFormData) => Promise<void>;
  updateRole: (name: string, data: UpdateRolePayload) => Promise<void>;
  deleteRole: (name: string) => Promise<void>;
  setSelectedRole: (role: Role | null) => void;
  setFilters: (filters: FilterParams) => void;
  resetPagination: () => void;
  reset: () => void;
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

  // Unified fetch function that handles both regular fetch and search
  fetchData: async (page = 1, limit = 10, filters?: FilterParams) => {
    const state = get();
    if (state.isLoading) return;
    
    // Use provided filters or current state filters
    const currentFilters = filters || state.filters;
    
    // Prevent duplicate API calls with same parameters
    if (state.pagination.page === page && 
        state.pagination.limit === limit && 
        deepEqual(state.filters, currentFilters) && 
        state.roles.length > 0) {
      return;
    }
    
    try {
      set({ isLoading: true });
      const response = await roleService.getRoles({ 
        page, 
        limit, 
        ...currentFilters 
      });
      const result = response.data.result;
      set({
        roles: result.data,
        pagination: {
          page: result.page,
          limit: result.size,
          total: result.totalElements,
          totalPages: result.totalPages,
        },
        filters: currentFilters,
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
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to create role";
      set({ isLoading: false });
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
      const updatedRoles = roles.map((r) =>
        r.name === name ? updatedRole : r
      );
      set({
        roles: updatedRoles,
        selectedRole:
          selectedRole?.name === name
            ? updatedRole
            : selectedRole,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to update role";
      set({ isLoading: false });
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
        selectedRole:
          selectedRole?.name === name ? null : selectedRole,
        isLoading: false,
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to delete role";
      set({ isLoading: false });
      throw error;
    }
  },

  setSelectedRole: (role: Role | null) => {
    set({ selectedRole: role });
  },

  setFilters: (filters: FilterParams) => {
    set({ filters });
  },

  resetPagination: () => {
    set({
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });
  },

  reset: () => {
    set({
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
    });
  },
}));



