import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Role } from "@/types/role";
import { usePermissions } from "@/hooks/usePermissions";

interface ColumnsProps {
  onDelete: (roleName: string) => void;
  onEdit: (role: Role) => void;
}

export const createRoleColumns = ({ onDelete, onEdit }: ColumnsProps): ColumnDef<Role>[] => [
  {
    accessorKey: "name",
    header: "Role",
    cell: ({ row }) => {
      const role = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{role.name}</span>
          {role.description && (
            <span className="text-sm text-gray-500">{role.description}</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "permissions",
    header: "Permissions",
    cell: ({ row }) => {
      const permissions = row.original.permissions || [];
      return (
        <div className="flex flex-wrap gap-1">
          {permissions.length === 0 ? (
            <span className="text-sm text-gray-500">None</span>
          ) : (
            permissions.map((p, idx) => (
              <Badge key={idx} variant="secondary">{p.name}</Badge>
            ))
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const role = row.original;
      const { canUpdate, canDelete } = usePermissions();
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUpdate('role') && (
              <DropdownMenuItem onClick={() => onEdit(role)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Role
              </DropdownMenuItem>
            )}
            {canDelete('role') && (
              <DropdownMenuItem className="text-red-600" onClick={() => onDelete(role.name)}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Role
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];



