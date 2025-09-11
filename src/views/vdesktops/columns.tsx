import { ProvisionJobStatusBadge } from "@/components/common/provision-job-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VirtualDesktop } from "@/types/vitural-desktop";
import { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface ColumnsProps {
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
  provisionJobStatuses = {},
}: ColumnsProps): ColumnDef<VirtualDesktop>[] => [
  {
    accessorKey: "name",
    header: "Virtual Desktop",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      return (
        <div className="flex flex-col">
          <Link
            to={`/vdesktops/${virtualDesktop.id}`}
            className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
          >
            {virtualDesktop.name}
          </Link>
          <span className="text-sm text-gray-500">
            ID: {virtualDesktop.id.slice(0, 8)}...
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "connection",
    header: "Connection Info",
    cell: ({ row }) => {
      const { ipPublic, portPublic } = row.original;
      
      const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
      };

      return (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-gray-600">{ipPublic}:{portPublic}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(`${ipPublic}:${portPublic}`, 'Connection info')}
              className="h-6 w-6 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Password: ••••••••</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(row.original.password, 'Password')}
              className="h-6 w-6 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "specs",
    header: "Specifications",
    cell: ({ row }) => {
      const { cpu, ram, gpu, volumeType, volumeSize } = row.original;
      return (
        <div className="text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <div>
              <div>CPU: {cpu}</div>
              <div>RAM: {ram}</div>
            </div>
            <div>
              <div>Storage: {volumeSize} {volumeType}</div>
              {gpu && <div>GPU: {gpu}</div>}
            </div>
          </div>
        </div>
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
    header: "OS Type",
    cell: ({ row }) => {
      const osType = row.original.typeVirtualDesktop;
      return (
        <Badge variant="outline" className="text-gray-600">
          {osType}
        </Badge>
      );
    },
  },
  {
    accessorKey: "provisionStatus",
    header: "Status",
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
        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
          Ready
        </Badge>
      );
    },
  },
  {
    accessorKey: "project",
    header: "Project",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      // This would need to be populated from the API response
      return (
        <span className="text-sm text-gray-600">
          {virtualDesktop.project ? `${virtualDesktop.project.name}` : 'N/A'}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      
      const handleConnect = () => {
        // This could open RDP connection or show connection instructions
        toast.info("Opening connection instructions...");
      };

      return (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleConnect}
            className="h-8"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Connect
          </Button>
        </div>
      );
    },
  },
];
