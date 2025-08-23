import { create } from "zustand";
import {
  VirtualDesktop,
  UpdateVirtualDesktopFormData,
  PaginationParams,
  FilterParams,
} from "@/types";
import { virtualDesktopService } from "@/lib/services/virtualDesktopService";
import { toast } from "sonner";

interface VirtualDesktopsState {
  virtualDesktops: VirtualDesktop[];
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: FilterParams;
  
  // Actions
  fetchVirtualDesktops: (page?: number, limit?: number) => Promise<void>;
  searchVirtualDesktops: (filters: FilterParams) => Promise<void>;
  searchVirtualDesktopsWithPagination: (
    filters: FilterParams,
    page: number,
    limit: number
  ) => Promise<void>;
  getVirtualDesktopById: (id: string) => Promise<VirtualDesktop | null>;
  updateVirtualDesktop: (
    id: string,
    data: UpdateVirtualDesktopFormData
  ) => Promise<void>;
  deleteVirtualDesktop: (id: string) => Promise<void>;
  setFilters: (filters: FilterParams) => void;
  resetPagination: () => void;
}

export const useVirtualDesktopsStore = create<VirtualDesktopsState>(
  (set, get) => ({
    virtualDesktops: [],
    isLoading: false,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    filters: {},

    fetchVirtualDesktops: async (page = 1, limit = 10) => {
      const state = get();
      if (state.isLoading) return;
      
      try {
        set({ isLoading: true });

        const response = await virtualDesktopService.getVirtualDesktops({ page, limit });
        
        // Handle the API response structure
        const result = response.data.result;

        set({
          virtualDesktops: result.data,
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
          error?.response?.data?.message || error.message || "Failed to fetch virtual desktops";
        set({ isLoading: false });
        toast.error(errorMessage);
        throw error;
      }
    },

    searchVirtualDesktops: async (filters: FilterParams) => {
      const state = get();
      if (state.isLoading) return;
      
      try {
        set({ isLoading: true });

        const response = await virtualDesktopService.getVirtualDesktops({
          page: 1,
          limit: state.pagination.limit,
          ...filters,
        });

        // Handle the API response structure
        const result = response.data.result;

        set({
          virtualDesktops: result.data,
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
          error?.response?.data?.message || error.message || "Failed to search virtual desktops";
        set({ isLoading: false });
        toast.error(errorMessage);
        throw error;
      }
    },

    searchVirtualDesktopsWithPagination: async (
      filters: FilterParams,
      page: number,
      limit: number
    ) => {
      const state = get();
      if (state.isLoading) return;
      
      try {
        set({ isLoading: true });

        const response = await virtualDesktopService.getVirtualDesktops({
          page,
          limit,
          ...filters,
        });

        // Handle the API response structure
        const result = response.data.result;

        set({
          virtualDesktops: result.data,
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
          error?.response?.data?.message || error.message || "Failed to search virtual desktops with pagination";
        set({ isLoading: false });
        toast.error(errorMessage);
        throw error;
      }
    },

    getVirtualDesktopById: async (id: string) => {
      try {
        const response = await virtualDesktopService.getVirtualDesktop(id);
        return response.data.result;
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message || error.message || "Failed to get virtual desktop by id";
        console.error('Failed to get virtual desktop by id:', error);
        toast.error(errorMessage);
        return null;
      }
    },

    updateVirtualDesktop: async (
      id: string,
      data: UpdateVirtualDesktopFormData
    ) => {
      try {
        await virtualDesktopService.updateVirtualDesktop(id, data);
        // Refresh the list after update
        const { pagination } = get();
        await get().fetchVirtualDesktops(pagination.page, pagination.limit);
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message || error.message || "Failed to update virtual desktop";
        console.error('Failed to update virtual desktop:', error);
        toast.error(errorMessage);
        throw error;
      }
    },

    deleteVirtualDesktop: async (id: string) => {
      try {
        await virtualDesktopService.deleteVirtualDesktop(id);
        // Remove from local state
        set((state) => ({
          virtualDesktops: state.virtualDesktops.filter((vd) => vd.id !== id),
          pagination: {
            ...state.pagination,
            total: state.pagination.total - 1,
          },
        }));
      } catch (error: any) {
        const errorMessage =
          error?.response?.data?.message || error.message || "Failed to delete virtual desktop";
        console.error('Failed to delete virtual desktop:', error);
        toast.error(errorMessage);
        throw error;
      }
    },

    setFilters: (filters: FilterParams) => {
      set({ filters });
    },

    resetPagination: () => {
      set((state) => ({
        pagination: {
          ...state.pagination,
          page: 1,
        },
      }));
    },
  })
);
