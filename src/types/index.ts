export * from "./auth";
export * from "./user";
export * from "./permission";
export * from "./vitural-desktop";
export * from "./flavor";
export * from "./provision";
export * from "./app";

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  code: number;
  result: {
    data: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface FilterParams {
  search?: string;
  status?: string;
  role?: string;
  projectId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  actionType?: string;
  enabled?: boolean;
  winVersion?: string;
  linuxVersion?: string;
  runType?: string;
}

export interface ApiResponse<T> {
  code: number;
  result: T;
}

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface FormField {
  name: string;
  label: string;
  type:
    | "text"
    | "email"
    | "password"
    | "select"
    | "checkbox"
    | "textarea"
    | "multiselect";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validation?: any;
}

export interface NotificationState {
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number;
  timestamp: Date;
}

export interface LoadingState {
  isLoading: boolean;
  loadingMessage?: string;
}

export interface ErrorState {
  error: string | null;
  errorCode?: string;
}
