export interface VirtualDesktop {
  id: string;
  name: string;
  ip: string;
  password: string;
  hasGPU: "YES" | "NO";
  port: string;
  volumeType: string;
  volumeSize: string;
  idInstance: string;
  userId: string | null;
  projectId: string | null;
  gpu: string;
  ram: string;
  cpu: string;
}
