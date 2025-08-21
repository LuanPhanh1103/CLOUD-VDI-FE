import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Permission } from "@/types/permission";

interface ColumnsProps {
  onDelete: (name: string) => void;
  onEdit: (permission: Permission) => void;
}

export const createPermissionColumns = ({ onDelete, onEdit }: ColumnsProps): ColumnDef<Permission>[] => [
  {
    accessorKey: "name",
    header: "Permission",
    cell: ({ row }) => {
      const permission = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{permission.name}</span>
          {permission.description && (
            <span className="text-sm text-gray-500">{permission.description}</span>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const permission = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(permission)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Permission
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600" onClick={() => onDelete(permission.name)}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Permission
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];



