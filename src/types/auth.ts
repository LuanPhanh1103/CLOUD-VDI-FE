import { Permission } from "./permission";

export interface LoginResponse  extends AuthUser {
  token: string;
}

export interface AuthUser {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  permissions: Permission[];
}
