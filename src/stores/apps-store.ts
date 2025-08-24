import { create } from 'zustand';
import { App, PaginationParams, FilterParams } from '../types';
import { appService } from '../lib/services/appService';

interface AppsState {
  apps: App[];
  currentApp: App | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    totalElements: number;
    totalPages: number;
  };
  filters: FilterParams;
}

interface AppsActions {
  // Fetch actions
  fetchApps: (params?: PaginationParams & FilterParams) => Promise<void>;
  fetchAppById: (id: string) => Promise<void>;
  
  // CRUD actions
  createApp: (app: Omit<App, 'id'>) => Promise<void>;
  updateApp: (id: string, app: Partial<App>) => Promise<void>;
  deleteApp: (id: string) => Promise<void>;
  toggleAppStatus: (id: string, enabled: boolean) => Promise<void>;
  
  // State management
  setCurrentApp: (app: App | null) => void;
  setFilters: (filters: Partial<FilterParams>) => void;
  setPagination: (pagination: Partial<AppsState['pagination']>) => void;
  clearError: () => void;
  reset: () => void;
}

const initialState: AppsState = {
  apps: [],
  currentApp: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    totalElements: 0,
    totalPages: 0,
  },
  filters: {},
};

export const useAppsStore = create<AppsState & AppsActions>((set, get) => ({
  ...initialState,

  fetchApps: async (params: PaginationParams & FilterParams = { page: 1, limit: 10 }) => {
    try {
      set({ isLoading: true, error: null });
      const currentState = get();
      const requestParams = {
        page: params.page ?? currentState.pagination.page,
        limit: params.limit ?? currentState.pagination.limit,
        ...params,
      };

      const response = await appService.getApps(requestParams);
      
      set({
        apps: response.result.data,
        pagination: {
          page: response.result.page,
          limit: response.result.size,
          totalElements: response.result.totalElements,
          totalPages: response.result.totalPages,
        },
        filters: requestParams,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch apps',
        isLoading: false,
      });
    }
  },

  fetchAppById: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      const response = await appService.getAppById(id);
      set({ currentApp: response.result, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch app',
        isLoading: false,
      });
    }
  },

  createApp: async (app: Omit<App, 'id'>) => {
    try {
      set({ isLoading: true, error: null });
      await appService.createApp(app);
      // Refresh the apps list
      await get().fetchApps();
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create app',
        isLoading: false,
      });
      throw error;
    }
  },

  updateApp: async (id: string, app: Partial<App>) => {
    try {
      set({ isLoading: true, error: null });
      await appService.updateApp(id, app);
      // Update current app if it's the one being edited
      const currentApp = get().currentApp;
      if (currentApp && currentApp.id === id) {
        set({ currentApp: { ...currentApp, ...app } });
      }
      // Update in current list
      const currentApps = get().apps;
      const updatedApps = currentApps.map(appItem =>
        appItem.id === id ? { ...appItem, ...app } : appItem
      );
      set({ apps: updatedApps, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update app',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteApp: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      await appService.deleteApp(id);
      // Remove from current list
      const currentApps = get().apps;
      const updatedApps = currentApps.filter(app => app.id !== id);
      set({ apps: updatedApps });
      
      // Clear current app if it's the one being deleted
      const currentApp = get().currentApp;
      if (currentApp && currentApp.id === id) {
        set({ currentApp: null });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete app',
        isLoading: false,
      });
      throw error;
    }
  },

  toggleAppStatus: async (id: string, enabled: boolean) => {
    try {
      set({ isLoading: true, error: null });
      await appService.toggleAppStatus(id, enabled);
      // Update in current list
      const currentApps = get().apps;
      const updatedApps = currentApps.map(app =>
        app.id === id ? { ...app, enabled } : app
      );
      set({ apps: updatedApps });
      
      // Update current app if it's the one being toggled
      const currentApp = get().currentApp;
      if (currentApp && currentApp.id === id) {
        set({ currentApp: { ...currentApp, enabled } });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to toggle app status',
        isLoading: false,
      });
      throw error;
    }
  },

  setCurrentApp: (app: App | null) => {
    set({ currentApp: app });
  },

  setFilters: (filters: Partial<FilterParams>) => {
    const currentFilters = get().filters;
    set({ filters: { ...currentFilters, ...filters } });
  },

  setPagination: (pagination: Partial<AppsState['pagination']>) => {
    const currentPagination = get().pagination;
    set({ pagination: { ...currentPagination, ...pagination } });
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set(initialState);
  },
}));
