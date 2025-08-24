import axiosClient from './axiosClient';
import { App, PaginationParams, PaginatedResponse, ApiResponse, FilterParams } from '../../types';

export const appService = {
  // Lấy danh sách app với phân trang
  getApps: async (params: PaginationParams & FilterParams): Promise<PaginatedResponse<App>> => {
    const response = await axiosClient.get('/apps', { params });
    return response.data;
  },

  // Lấy app theo ID
  getAppById: async (id: string): Promise<ApiResponse<App>> => {
    const response = await axiosClient.get(`/apps/${id}`);
    return response.data;
  },

  // Tạo app mới
  createApp: async (app: Omit<App, 'id'>): Promise<ApiResponse<App>> => {
    const response = await axiosClient.post('/apps', app);
    return response.data;
  },

  // Cập nhật app
  updateApp: async (id: string, app: Partial<App>): Promise<ApiResponse<App>> => {
    const response = await axiosClient.put(`/apps/${id}`, app);
    return response.data;
  },

  // Xóa app
  deleteApp: async (id: string): Promise<ApiResponse<void>> => {
    const response = await axiosClient.delete(`/apps/${id}`);
    return response.data;
  },

  // Cập nhật trạng thái enabled/disabled
  toggleAppStatus: async (id: string, enabled: boolean): Promise<ApiResponse<App>> => {
    const response = await axiosClient.patch(`/apps/${id}/status`, { enabled });
    return response.data;
  },

  // Lấy danh sách app đã kích hoạt
  getEnabledApps: async (): Promise<ApiResponse<App[]>> => {
    const response = await axiosClient.get('/apps/enabled');
    return response.data;
  },

  // Tìm kiếm app theo tên
  searchApps: async (searchTerm: string): Promise<ApiResponse<App[]>> => {
    const response = await axiosClient.get('/apps/search', { params: { q: searchTerm } });
    return response.data;
  }
};
