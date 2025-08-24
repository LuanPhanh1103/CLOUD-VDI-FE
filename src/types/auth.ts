import { User } from "./user";

export interface LoginResponse extends User {
  token: string;
}

export const CORE_PERMISSIONS = {
  ADMIN: 'admin',
} as const;

export type CorePermissionName = typeof CORE_PERMISSIONS[keyof typeof CORE_PERMISSIONS];

// Generic permission type for dynamic permissions from API
export type PermissionName = string;
