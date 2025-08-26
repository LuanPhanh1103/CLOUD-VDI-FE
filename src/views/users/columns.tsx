import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { User } from "@/types/user"
import { Link } from "react-router-dom"
import { usePermissions } from "@/hooks/usePermissions"

interface ColumnsProps {
  onDelete: (userId: string) => void;
}

export const createColumns = ({ onDelete }: ColumnsProps): ColumnDef<User>[] => [
  {
    accessorKey: "name",
    header: "User",
    cell: ({ row }) => {
      const user = row.original
      return (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-blue-600">
              {user.firstName.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{`${user.firstName} ${user.lastName}`}</p>
            <p className="text-sm text-gray-500">@{user.username}</p>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "roles",
    header: "Roles",
    cell: ({ row }) => {
      const roles = row.original.roles
      return (
        <div className="flex flex-wrap gap-1">
          {roles.map((role, index) => (
            <Badge key={index} variant={getRoleBadgeVariant(role.name)}>
              {role.name}
            </Badge>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      return <span className="text-sm text-gray-600">{row.original.email}</span>
    },
  },
  {
    accessorKey: "gender",
    header: "Gender",
    cell: ({ row }) => {
      return (
        <Badge variant="outline" className="capitalize">
          {row.original.gender.toLowerCase()}
        </Badge>
      )
    },
  },
  {
    accessorKey: "age",
    header: "Age",
    cell: ({ row }) => {
      return <span className="text-sm text-gray-600">{row.original.age}</span>
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const user = row.original
      const { canUpdateUsers, canDeleteUsers } = usePermissions()

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUpdateUsers() && (
              <DropdownMenuItem asChild>
                <Link to={`/users/${user.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit User
                </Link>
              </DropdownMenuItem>
            )}
            {canDeleteUsers() && (
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => onDelete(user.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete User
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

// Helper function to get badge variant based on role
function getRoleBadgeVariant(roleName: string) {
  switch (roleName.toLowerCase()) {
    case 'admin':
      return 'destructive'
    case 'manager':
      return 'default'
    case 'user':
      return 'secondary'
    default:
      return 'secondary'
  }
}
