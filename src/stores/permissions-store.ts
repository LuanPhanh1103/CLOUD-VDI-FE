"use client";

import { permissionService } from "@/lib/services/permissionService";
import { PermissionFormData } from "@/lib/validations";
import { FilterParams } from "@/types";
import { Permission } from "@/types/permission";
import { toast } from "sonner";
import { create } from "zustand";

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

  fetchPermissions: (page?: number, limit?: number) => Promise<void>;
  searchPermissions: (filters: FilterParams) => Promise<void>;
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

  fetchPermissions: async (page = 1, limit = 10) => {
    try {
      set({ isLoading: true });
      const { filters } = get();
      const response = await permissionService.getPermissions({
        page,
        limit,
        ...filters,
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
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch permissions";
      set({ isLoading: false });
      toast.error(errorMessage);
    }
  },

  searchPermissions: async (filters: FilterParams) => {
    try {
      set({ isLoading: true });
      const response = await permissionService.getPermissions({
        page: 1,
        limit: get().pagination.limit,
        ...filters,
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
        filters,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to search permissions";
      set({ isLoading: false });
      toast.error(errorMessage);
    }
  },

  getPermissionById: async (id: string) => {
    try {
      set({ isLoading: true });
      const response = await permissionService.getPermission(id);
      const permission = response.data.result;
      set({ selectedPermission: permission, isLoading: false });
      return permission;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      return null;
    }
  },

  createPermission: async (data: PermissionFormData) => {
    try {
      set({ isLoading: true });
      const response = await permissionService.createPermission(data);
      const newPermission = response.data.result;
      const { permissions } = get();
      set({ permissions: [newPermission, ...permissions], isLoading: false });
      toast.success("Permission created successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  updatePermission: async (name: string, data: Partial<Permission>) => {
    try {
      set({ isLoading: true });
      const response = await permissionService.updatePermission(name, data);
      const updatedPermission = response.data.result;
      const { permissions, selectedPermission } = get();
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
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update permission";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  deletePermission: async (name: string) => {
    try {
      set({ isLoading: true });
      await permissionService.deletePermission(name);
      const { permissions, selectedPermission } = get();
      const updatedPermissions = permissions.filter((p) => p.name !== name);
      set({
        permissions: updatedPermissions,
        selectedPermission:
          selectedPermission?.name === name ? null : selectedPermission,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete permission";
      set({ isLoading: false });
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
