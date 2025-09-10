export interface Flavor {
  flavorId: string;
  name: string;
  ram: string; // RAM in MB
  disk: string;
  cpu: string;
}

export interface FlavorResponse {
  code: number;
  result: {
    data: Flavor[];
  };
}
