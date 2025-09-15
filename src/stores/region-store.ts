import { GLOBAL_CONFIGS } from "@/configs/global-configs";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RegionState {
  currentRegion: string;
  regions: string[];
  setRegion: (region: string) => void;
}

export const useRegionStore = create<RegionState>()(
  persist(
    (set, get) => ({
      currentRegion: GLOBAL_CONFIGS.DEFAULT_REGION,
      regions: GLOBAL_CONFIGS.REGIONS,
      setRegion: (region: string) => {
        const { regions } = get();
        if (!regions.includes(region)) return;
        set({ currentRegion: region });
      },
    }),
    {
      name: "region-storage",
      partialize: (state) => ({ currentRegion: state.currentRegion }),
    }
  )
);


