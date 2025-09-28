import { z } from "zod";
import { ProjectRole } from "@/types/project";

// Auth validation schemas
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

// User validation schemas
export const createUserSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username can only contain letters, numbers, underscores, and hyphens"
    ),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: z
    .string()
    .min(1, "Please confirm your password"),
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  email: z.email("Please enter a valid email address"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  age: z
    .string()
    .min(1, "Age is required")
    .refine((val) => {
      const num = parseInt(val);
      return !isNaN(num) && num >= 1 && num <= 120;
    }, "Age must be between 1 and 120"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const updateUserSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.email("Please enter a valid email address").optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  age: z.string().optional(),
  roles: z.array(z.string()).min(1, "At least one role is required"),
});

// Permission validation schemas
export const permissionSchema = z.object({
  name: z
    .string()
    .min(1, "Permission name is required")
    .max(100, "Permission name must be less than 100 characters"),
  description: z.string().optional(),
});

// Role validation schemas
export const roleSchema = z.object({
  name: z
    .string()
    .min(1, "Role name is required")
    .max(100, "Role name must be less than 100 characters"),
  description: z.string().optional(),
  permissions: z.array(z.string()),
});

export const validateUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export type LoginFormData = z.infer<typeof loginSchema>;
export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type CreateUserBackendData = Omit<CreateUserFormData, 'confirmPassword'>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
export type PermissionFormData = z.infer<typeof permissionSchema>;
export type RoleFormData = z.infer<typeof roleSchema>;

// Project validation schemas
export const createProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(200, "Project name must be less than 200 characters"),
  description: z.string().max(1000, "Description too long").optional(),
  ownerId: z.string().min(1, "Owner is required"),
});

export const updateProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(200, "Project name must be less than 200 characters")
    .optional(),
  description: z.string().max(1000, "Description too long").optional(),
  ownerId: z.string().optional(),
});

export const addProjectMemberSchema = z.object({
  userId: z.string().min(1, "User is required"),
  projectRole: z.nativeEnum(ProjectRole),
});

export type CreateProjectFormData = z.infer<typeof createProjectSchema>;
export type UpdateProjectFormData = z.infer<typeof updateProjectSchema>;
export type AddProjectMemberFormData = z.infer<typeof addProjectMemberSchema>;

// Virtual Desktop validation schemas
export const updateVirtualDesktopSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be less than 200 characters"),
  userId: z.string().min(1, "User is required"),
  domainAccountPassword: z
    .string()
    .min(1, "Domain account password is required")
    .max(100, "Domain account password must be less than 100 characters"),
});

export type UpdateVirtualDesktopFormData = z.infer<typeof updateVirtualDesktopSchema>;

// Create Virtual Desktop validation schema
export const createVirtualDesktopSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name must be less than 200 characters"),
  usernameOfVdi: z
    .string()
    .min(1, "VDI username is required")
    .max(50, "VDI username must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "VDI username can only contain letters, numbers, underscores, and hyphens"
    ),
  domainAccountUsername: z
    .string()
    .max(50, "Domain account username must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]*$/,
      "Domain account username can only contain letters, numbers, underscores, and hyphens"
    )
    .optional(),
  flavorId: z.string().min(1, "Flavor is required"),
  projectId: z.string().min(1, "Project is required"),
  userId: z.string().min(1, "User is required"),
  volumeSize: z.number().min(30, "Volume size must be at least 30GB").max(1000, "Volume size must be less than 1000GB"),
  hasGPU: z.enum(["YES", "NO"]),
  typeVirtualDesktop: z.string().min(1, "Virtual desktop type is required"),
  type: z.enum(["organization", "personal", "add-resource"]).default("organization"),
  volType: z.string().default("SSD"),
  baseVolId: z.string().min(1, "Base volume ID is required"),
  count: z.number().min(1, "Count must be at least 1").max(3, "Count must be less than or equal to 3").default(1),
  cpu: z.string().optional(),
  gpu: z.string().optional(),
  ram: z.string().optional(),
  volumeType: z.string().min(1, "Volume type is required"),
  apps: z.array(z.object({
    code: z.string(),
    actionType: z.enum(["INSTALL", "CONFIG"]),
    winVersion: z.string(),
    vars: z.record(z.string(), z.any()).default({}),
  })).default([]),
}).refine((data) => {
  if (data.type === "add-resource") {
    return data.domainAccountUsername && data.domainAccountUsername.trim().length > 0;
  }
  return true;
}, {
  message: "Domain account username is required when provision type is 'Add Resource'",
  path: ["domainAccountUsername"],
});

export type CreateVirtualDesktopFormData = z.infer<typeof createVirtualDesktopSchema>;
