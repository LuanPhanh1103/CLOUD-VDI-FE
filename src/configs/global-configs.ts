import {removeTrailingSlash} from "@/lib/utils";


const rawRegions = (import.meta.env.VITE_REGIONS as string | undefined)?.split(",").map(r => r.trim()).filter(Boolean);
const regions = (rawRegions && rawRegions.length > 0) ? rawRegions : ["yha_yoga", "test1"]; 
const defaultRegionEnv = (import.meta.env.VITE_DEFAULT_REGION as string | undefined)?.trim();
const defaultRegion = defaultRegionEnv && regions.includes(defaultRegionEnv) ? defaultRegionEnv : regions[0];

export const GLOBAL_CONFIGS = {
  API_URL: removeTrailingSlash(import.meta.env.VITE_API_URL!) || "http://localhost:3000/api",
  REGIONS: regions,
  DEFAULT_REGION: defaultRegion,
};
