import { Permission } from "./permission";
import { VirtualDesktop } from "./vitural-desktop";

export interface Role {
  name: string;
  description: string;
  permissions: Permission[];
}

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  age: string;
  roles: Role[];
  virtualDesktops: VirtualDesktop[];
}
