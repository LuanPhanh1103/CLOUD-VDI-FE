import { Project } from "./project";
import { User } from "./user";

export interface VirtualDesktop {
  id: string;
  name: string;
  ipLocal: string;
  ipPublic: string;
  hasGPU: "YES" | "NO";
  portLocal: string;
  portPublic: string;
  volumeType: string;
  volumeSize: string;
  idInstance: string;
  region: string;
  domainName: string;
  domainOu: string;
  domainAccountUsername: string;
  domainAccountPassword: string;
  user: User;
  project: Project;
  ram: string;
  cpu: string;
  gpu: string;
  typeVirtualDesktop?: string;
}

export interface UpdateVirtualDesktopFormData {
  name: string;
  userId: string;
  domainAccountPassword: string;
}
