import { z } from "zod";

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
  username: z.string().min(3, "Username must be at least 3 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.email("Invalid email address"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  age: z.string().min(1, "Age is required"),
  roles: z
    .array(
      z.object({
        name: z.string().min(1, "Role name is required"),
        description: z.string().min(1, "Role description is required"),
        permissions: z.array(z.any()),
      })
    )
    .min(1, "At least one role is required"),
  virtualDesktops: z.array(z.any()).optional(),
});

export const updateUserSchema = createUserSchema.partial();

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
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
