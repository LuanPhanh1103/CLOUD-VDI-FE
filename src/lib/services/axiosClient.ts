import { GLOBAL_CONFIGS } from "@/configs/global-configs";
import { useAuthStore } from "@/stores/auth-store";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";
import { useRegionStore } from "@/stores/region-store";

const axiosClient = axios.create({
  baseURL: GLOBAL_CONFIGS.API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { token } = useAuthStore.getState();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Append region query param to all requests except provision job status
    try {
      const { currentRegion } = useRegionStore.getState();
      // Build URL to safely append params regardless of relative/absolute
      const base = GLOBAL_CONFIGS.API_URL;
      const requestUrl = new URL(config.url || "", base);

      const isProvisionJobStatus = /\/provision\/jobs\/[^/]+$/.test(requestUrl.pathname);
      if (!isProvisionJobStatus) {
        // Merge existing params with region
        const existingParams = new URLSearchParams(requestUrl.search);
        if (!existingParams.has("region") && currentRegion) {
          existingParams.set("region", currentRegion);
        }
        // Also merge axios params object if exists
        if (config.params && typeof config.params === "object") {
          const paramsObj = config.params as Record<string, any>;
          if (paramsObj.region == null && currentRegion) {
            paramsObj.region = currentRegion;
          }
          config.params = paramsObj;
        } else if (currentRegion) {
          config.params = { region: currentRegion };
        }
      }
    } catch {}
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout(false);
      
      toast.error("Your session has expired. Please log in again.");
      
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
