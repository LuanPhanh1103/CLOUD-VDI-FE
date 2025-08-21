"use client";

import { userService } from "@/lib/services/userService";
import { CreateUserFormData, UpdateUserFormData } from "@/lib/validations";
import { FilterParams } from "@/types";
import { User } from "@/types/user";
import { toast } from "sonner";
import { create } from "zustand";

interface UsersState {
  // State
  users: User[];
  selectedUser: User | null;
  isLoading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: FilterParams;

  // Actions
  fetchUsers: (page?: number, limit?: number) => Promise<void>;
  searchUsers: (filters: FilterParams) => Promise<void>;
  searchUsersWithPagination: (filters: FilterParams, page: number, limit: number) => Promise<void>;
  getUserById: (id: string) => Promise<User | null>;
  createUser: (data: CreateUserFormData) => Promise<void>;
  updateUser: (id: string, data: UpdateUserFormData) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  setSelectedUser: (user: User | null) => void;
  setFilters: (filters: FilterParams) => void;
  resetPagination: () => void;
}

export const useUsersStore = create<UsersState>((set, get) => ({
  // Initial state
  users: [],
  selectedUser: null,
  isLoading: false,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  filters: {},

  // Actions
  fetchUsers: async (page = 1, limit = 10) => {
    try {
      set({ isLoading: true });

      const { filters } = get();
      const response = await userService.getUsers({
        page,
        limit,
        ...filters,
      });

      // Handle the API response structure
      const result = response.data.result;

      set({
        users: result.data,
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
        error instanceof Error ? error.message : "Failed to fetch users";
      set({ isLoading: false });
      toast.error(errorMessage);
    }
  },

  searchUsers: async (filters: FilterParams) => {
    try {
      set({ isLoading: true });

      const response = await userService.getUsers({
        page: 1,
        limit: get().pagination.limit,
        ...filters,
      });

      // Handle the API response structure
      const result = response.data.result;

      set({
        users: result.data,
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
        error instanceof Error ? error.message : "Failed to search users";
      set({ isLoading: false });
      toast.error(errorMessage);
    }
  },

  // New method to search users with pagination support
  searchUsersWithPagination: async (filters: FilterParams, page: number, limit: number) => {
    try {
      set({ isLoading: true });

      const response = await userService.getUsers({
        page,
        limit,
        ...filters,
      });

      // Handle the API response structure
      const result = response.data.result;

      set({
        users: result.data,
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
        error instanceof Error ? error.message : "Failed to search users";
      set({ isLoading: false });
      toast.error(errorMessage);
    }
  },

  getUserById: async (id: string) => {
    try {
      set({ isLoading: true });

      const response = await userService.getUser(id);
      const user = response.data.result;

      set({ selectedUser: user, isLoading: false });
      return user;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch user";
      set({ isLoading: false });
      toast.error(errorMessage);
      return null;
    }
  },

  createUser: async (data: CreateUserFormData) => {
    try {
      set({ isLoading: true });

      const response = await userService.createUser(data);
      const newUser = response.data.result;

      // Add new user to the list
      const { users } = get();
      set({
        users: [newUser, ...users],
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create user";
      set({ isLoading: false });
      throw error;
    }
  },

  updateUser: async (id: string, data: UpdateUserFormData) => {
    try {
      set({ isLoading: true });

      const response = await userService.updateUser(id, data);
      const updatedUser = response.data.result;

      // Update local state
      const { users, selectedUser } = get();
      const updatedUsers = users.map((u) => (u.id === id ? updatedUser : u));

      set({
        users: updatedUsers,
        selectedUser: selectedUser?.id === id ? updatedUser : selectedUser,
        isLoading: false,
      });

      toast.success("User updated successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update user";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  deleteUser: async (id: string) => {
    try {
      set({ isLoading: true });

      await userService.deleteUser(id);

      // Remove user from local state
      const { users, selectedUser } = get();
      const updatedUsers = users.filter((u) => u.id !== id);

      set({
        users: updatedUsers,
        selectedUser: selectedUser?.id === id ? null : selectedUser,
        isLoading: false,
      });

      toast.success("User deleted successfully");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete user";
      set({ isLoading: false });
      toast.error(errorMessage);
      throw error;
    }
  },

  setSelectedUser: (user: User | null) => {
    set({ selectedUser: user });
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
}));
