import { FlavorResponse } from "@/types/flavor";
import axiosClient from "./axiosClient";

export const openstackService = {
  // Get OpenStack flavors
  getFlavors: () =>
    axiosClient.get<FlavorResponse>("/openstack/flavors"),
};
