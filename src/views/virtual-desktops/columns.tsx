import { JobStatusBadge } from "@/components/common/job-status-badge";
import { ProvisionJobStatusBadge } from "@/components/common/provision-job-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { VirtualDesktop } from "@/types/vitural-desktop";
import { ColumnDef } from "@tanstack/react-table";
import {
  Download,
  Edit,
  MoreHorizontal,
  Settings,
  Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";

interface ColumnsProps {
  onDelete: (id: string) => void;
  onConfig: (virtualDesktop: VirtualDesktop) => void;
  onInstall: (virtualDesktop: VirtualDesktop) => void;
  jobStatuses: Record<
    string,
    {
      jobId: string;
      status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";
      lastUpdated: number;
    }
  >;
  provisionJobStatuses?: Record<
    string,
    {
      status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";
      lastUpdated: number;
      data?: any;
    }
  >;
}

export const createColumns = ({
  onDelete,
  onConfig,
  onInstall,
  jobStatuses,
  provisionJobStatuses = {},
}: ColumnsProps): ColumnDef<VirtualDesktop>[] => [
  {
    accessorKey: "name",
    header: "Virtual Desktop",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      return (
        <Link
          to={`/virtual-desktops/${virtualDesktop.id}`}
          className="flex flex-col hover:bg-gray-50 transition-colors"
        >
          <p className="font-medium text-gray-900">{virtualDesktop.name}</p>
          <p className="text-sm text-gray-500">
            ID: {virtualDesktop.idInstance}
          </p>
        </Link>
      );
    },
  },

  {
    accessorKey: "project",
    header: "Project",
    cell: ({ row }) => {
      const project = row.original.project;
      return (
        <Badge variant="outline" className="capitalize">
          {project?.name || "N/A"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "ipLocal",
    header: "Local IP",
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-600 font-mono">
          {row.original.ipLocal}
        </span>
      );
    },
  },
  {
    accessorKey: "ipPublic",
    header: "Public IP",
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-600 font-mono">
          {row.original.ipPublic}
        </span>
      );
    },
  },
  {
    accessorKey: "hasGPU",
    header: "GPU",
    cell: ({ row }) => {
      const hasGPU = row.original.hasGPU;
      return (
        <Badge variant={hasGPU === "YES" ? "default" : "secondary"}>
          {hasGPU === "YES" ? "Yes" : "No"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "typeVirtualDesktop",
    header: "Type",
    cell: ({ row }) => {
      return (
        <span className="text-sm text-gray-600 font-mono">
          {row.original.typeVirtualDesktop}
        </span>
      );
    },
  },
  {
    accessorKey: "specs",
    header: "Specifications",
    cell: ({ row }) => {
      const { cpu, ram, gpu } = row.original;
      return (
        <div className="text-sm text-gray-600">
          <div>CPU: {cpu}</div>
          <div>RAM: {ram}</div>
          {gpu && <div>GPU: {gpu}</div>}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Job Status",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      const jobStatus = jobStatuses[virtualDesktop.id];

      if (jobStatus) {
        return <JobStatusBadge status={jobStatus.status} />;
      }

      return (
        <Badge variant="outline" className="text-gray-500">
          No Job
        </Badge>
      );
    },
  },
  {
    accessorKey: "provisionStatus",
    header: "Provision Status",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      // Try to find provision job status by virtual desktop ID or name
      const provisionJobStatus = Object.values(provisionJobStatuses).find(
        (status) => status.data?.virtualDesktops?.some(
          (vd: any) => vd.id === virtualDesktop.id || vd.name === virtualDesktop.name
        )
      );

      if (provisionJobStatus) {
        return (
          <ProvisionJobStatusBadge
            status={provisionJobStatus.status}
            data={provisionJobStatus.data}
          />
        );
      }

      return (
        <Badge variant="outline" className="text-gray-500">
          Ready
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      const { canUpdateVirtualDesktops, canDelete } = usePermissions();

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUpdateVirtualDesktops() && (
              <DropdownMenuItem asChild>
                <Link to={`/virtual-desktops/${virtualDesktop.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Virtual Desktop
                </Link>
              </DropdownMenuItem>
            )}
            {canUpdateVirtualDesktops() && (
              <DropdownMenuItem onClick={() => onConfig(virtualDesktop)}>
                <Settings className="h-4 w-4 mr-2" />
                Configure VDI
              </DropdownMenuItem>
            )}
            {canUpdateVirtualDesktops() && (
              <DropdownMenuItem onClick={() => onInstall(virtualDesktop)}>
                <Download className="h-4 w-4 mr-2" />
                Install Apps
              </DropdownMenuItem>
            )}
            {canDelete('virtualDesktop') && (
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => onDelete(virtualDesktop.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Virtual Desktop
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
