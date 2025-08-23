import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2, Monitor } from "lucide-react"
import { VirtualDesktop } from "@/types/vitural-desktop"
import { Link } from "react-router-dom"

interface ColumnsProps {
  onDelete: (id: string) => void;
}

export const createColumns = ({ onDelete }: ColumnsProps): ColumnDef<VirtualDesktop>[] => [
  {
    accessorKey: "name",
    header: "Virtual Desktop",
    cell: ({ row }) => {
      const virtualDesktop = row.original
      return (
        <Link to={`/virtual-desktops/${virtualDesktop.id}`} className="flex flex-col hover:bg-gray-50 transition-colors">
            <p className="font-medium text-gray-900">{virtualDesktop.name}</p>
            <p className="text-sm text-gray-500">ID: {virtualDesktop.idInstance}</p>
        </Link>
      )
    },
  },
 
  {
    accessorKey: "project",
    header: "Project",
    cell: ({ row }) => {
      const project = row.original.project
      return (
        <Badge variant="outline" className="capitalize">
          {project?.name || 'N/A'}
        </Badge>
      )
    },
  },
  {
    accessorKey: "ipLocal",
    header: "Local IP",
    cell: ({ row }) => {
      return <span className="text-sm text-gray-600 font-mono">{row.original.ipLocal}</span>
    },
  },
  {
    accessorKey: "ipPublic",
    header: "Public IP",
    cell: ({ row }) => {
      return <span className="text-sm text-gray-600 font-mono">{row.original.ipPublic}</span>
    },
  },
  {
    accessorKey: "hasGPU",
    header: "GPU",
    cell: ({ row }) => {
      const hasGPU = row.original.hasGPU
      return (
        <Badge variant={hasGPU === "YES" ? "default" : "secondary"}>
          {hasGPU === "YES" ? "Yes" : "No"}
        </Badge>
      )
    },
  },
  {
    accessorKey: "specs",
    header: "Specifications",
    cell: ({ row }) => {
      const { cpu, ram, gpu } = row.original
      return (
        <div className="text-sm text-gray-600">
          <div>CPU: {cpu}</div>
          <div>RAM: {ram}</div>
          {gpu && <div>GPU: {gpu}</div>}
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const virtualDesktop = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/virtual-desktops/${virtualDesktop.id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Virtual Desktop
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => onDelete(virtualDesktop.id)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Virtual Desktop
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
