import { User } from "./user";

export interface ProjectMember {
  user: User;
  projectRole: ProjectRole;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  owner: User;
  members: User[];
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  ownerId: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  ownerId?: string;
}

export interface ProjectAddMember {
  userId: string;
  projectRole: ProjectRole;
}

export enum ProjectRole {
  MEMBER = "MEMBER",
  OWNER = "OWNER",
}
