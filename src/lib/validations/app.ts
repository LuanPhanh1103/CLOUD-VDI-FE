import { z } from 'zod';

export const appSchema = z.object({
  code: z.string()
    .min(1, 'App code là bắt buộc')
    .min(2, 'App code phải có ít nhất 2 ký tự')
    .max(50, 'App code không được vượt quá 50 ký tự'),

  name: z.string()
    .min(1, 'Tên app là bắt buộc')
    .min(2, 'Tên app phải có ít nhất 2 ký tự')
    .max(100, 'Tên app không được vượt quá 100 ký tự'),

  actionType: z.enum(['CONFIG', 'INSTALL']),

  winVersion: z.array(z.string())
    .default([]),

  linuxVersion: z.array(z.string())
    .default([]),

  requiredVars: z.array(z.string())
    .default([]),

  enabled: z.boolean()
    .default(true),

  runType: z.enum(['ROLE', 'PLAYBOOK']),

  roleName: z.string().nullable()
    .default(null),

  playbookPath: z.string().nullable()
    .default(null),
}).refine((data) => {
  // At least one version type must be selected
  return data.winVersion.length > 0 || data.linuxVersion.length > 0;
}, {
  message: "Phải chọn ít nhất một phiên bản Windows hoặc Linux",
  path: ["winVersion"]
}).refine((data) => {
  // Validate runType specific fields
  if (data.runType === 'ROLE') {
    return data.roleName && data.roleName.trim().length > 0;
  }
  return true;
}, {
  message: "Role name là bắt buộc khi chọn ROLE",
  path: ["roleName"]
}).refine((data) => {
  // Validate playbook path
  if (data.runType === 'PLAYBOOK') {
    return data.playbookPath && data.playbookPath.trim().length > 0;
  }
  return true;
}, {
  message: "Playbook path là bắt buộc khi chọn PLAYBOOK",
  path: ["playbookPath"]
});

export const appUpdateSchema = appSchema.partial();

export const appFilterSchema = z.object({
  search: z.string().optional(),
  actionType: z.enum(['CONFIG', 'INSTALL']).optional(),
  enabled: z.boolean().optional(),
  winVersion: z.string().optional(),
  linuxVersion: z.string().optional(),
  runType: z.enum(['ROLE', 'PLAYBOOK']).optional(),
});

export type AppFormData = z.infer<typeof appSchema>;
export type AppUpdateData = z.infer<typeof appUpdateSchema>;
export type AppFilterData = z.infer<typeof appFilterSchema>;
