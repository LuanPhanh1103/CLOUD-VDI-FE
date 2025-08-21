import { Permission } from "./permission";
import { Role } from "./role";
import { VirtualDesktop } from "./vitural-desktop";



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
