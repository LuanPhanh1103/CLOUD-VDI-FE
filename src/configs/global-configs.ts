import {removeTrailingSlash} from "@/lib/utils";

export const GLOBAL_CONFIGS = {
  API_URL: removeTrailingSlash(import.meta.env.VITE_API_URL!) || "http://localhost:3000/api",
};
