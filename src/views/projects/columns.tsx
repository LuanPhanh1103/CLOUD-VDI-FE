import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Project } from "@/types/project";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";

export const createProjectColumns = ({
  onDelete,
  onAddMember,
}: {
  onDelete: (id: string) => void;
  onAddMember: (projectId: string) => void;
}): ColumnDef<Project>[] => [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const project = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{project.name}</span>
          {project.description && (
            <span className="text-sm text-gray-500">{project.description}</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "owner",
    header: "Owner",
    cell: ({ row }) => {
      const project = row.original;
      return (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-xs font-medium text-blue-600">
              {project.owner.firstName.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{`${project.owner.firstName} ${project.owner.lastName}`}</p>
            <p className="text-xs text-gray-500">@{project.owner.username}</p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "members",
    header: "Members",
    cell: ({ row }) => {
      const project = row.original;
      const memberCount = project.members?.length || 0;
      return (
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">{memberCount} members</span>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const project = row.original;
      const { canUpdateProjects, canDelete, canCreateProjectMembers } = usePermissions();

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUpdateProjects() && (
              <DropdownMenuItem asChild>
                <Link to={`/projects/${project.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Project
                </Link>
              </DropdownMenuItem>
            )}
            {canCreateProjectMembers() && (
              <DropdownMenuItem onClick={() => onAddMember(project.id)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Project Member
              </DropdownMenuItem>
            )}
            {canDelete('project') && (
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => onDelete(project.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Project
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
