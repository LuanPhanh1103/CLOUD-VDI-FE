"use client";

import { permissionService } from "@/lib/services/permissionService";
import { PermissionFormData } from "@/lib/validations";
import { FilterParams } from "@/types";
import { Permission } from "@/types/permission";
import { toast } from "sonner";
import { create } from "zustand";
import { deepEqual } from "@/lib/utils";

interface PermissionsState {
  permissions: Permission[];
  selectedPermission: Permission | null;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: FilterParams;

  fetchData: (page?: number, limit?: number, filters?: FilterParams) => Promise<void>;
  getPermissionById: (id: string) => Promise<Permission | null>;
  createPermission: (data: PermissionFormData) => Promise<void>;
  updatePermission: (name: string, data: Partial<Permission>) => Promise<void>;
  deletePermission: (name: string) => Promise<void>;
  setSelectedPermission: (permission: Permission | null) => void;
  setFilters: (filters: FilterParams) => void;
  resetPagination: () => void;
}

export const usePermissionsStore = create<PermissionsState>((set, get) => ({
  permissions: [],
  selectedPermission: null,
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
        state.permissions.length > 0) {
      return;
    }
    
    try {
      set({ isLoading: true });
      const response = await permissionService.getPermissions({
        page,
        limit,
        ...currentFilters,
      });
      const result = response.data.result;
      set({
        permissions: result.data,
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
        error?.response?.data?.message || error?.message || "Failed to fetch permissions";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  getPermissionById: async (id: string) => {
    const state = get();
    if (state.isLoading) return null;
    
    try {
      set({ isLoading: true });
      const response = await permissionService.getPermission(id);
      const permission = response.data.result;
      set({ selectedPermission: permission, isLoading: false });
      return permission;
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to fetch permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      return null;
    }
  },

  createPermission: async (data: PermissionFormData) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await permissionService.createPermission(data);
      const newPermission = response.data.result;
      const { permissions } = state;
      set({ permissions: [newPermission, ...permissions], isLoading: false });
      toast.success("Permission created successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to create permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  updatePermission: async (name: string, data: Partial<Permission>) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      const response = await permissionService.updatePermission(name, data);
      const updatedPermission = response.data.result;
      const { permissions, selectedPermission } = state;
      const updatedPermissions = permissions.map((p) =>
        p.name === name ? updatedPermission : p
      );
      set({
        permissions: updatedPermissions,
        selectedPermission:
          selectedPermission?.name === name
            ? updatedPermission
            : selectedPermission,
        isLoading: false,
      });
      toast.success("Permission updated successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to update permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  deletePermission: async (name: string) => {
    const state = get();
    if (state.isLoading) return;
    
    try {
      set({ isLoading: true });
      await permissionService.deletePermission(name);
      const { permissions, selectedPermission } = state;
      const updatedPermissions = permissions.filter((p) => p.name !== name);
      set({
        permissions: updatedPermissions,
        selectedPermission:
          selectedPermission?.name === name ? null : selectedPermission,
        isLoading: false,
      });
      toast.success("Permission deleted successfully");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "Failed to delete permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  setSelectedPermission: (permission: Permission | null) =>
    set({ selectedPermission: permission }),
  setFilters: (filters: FilterParams) => set({ filters }),
  resetPagination: () =>
    set({
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    }),
}));
