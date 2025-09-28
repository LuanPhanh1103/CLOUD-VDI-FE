import { useAlertDialog } from "@/components/providers/alert-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { openstackService } from "@/lib/services/openstackService";
import { virtualDesktopService } from "@/lib/services/virtualDesktopService";
import { VirtualDesktop } from "@/types/vitural-desktop";
import { ColumnDef } from "@tanstack/react-table";
import {
  Copy,
  Download,
  Edit,
  ExternalLink,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import React from "react";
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
    size: 200,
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
    accessorKey: "ipPublic",
    header: "Public IP",
    size: 120,
    cell: ({ row }) => {
      const { ipPublic, portPublic } = row.original;

      const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
      };

      return (
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-gray-600">
            {ipPublic}:{portPublic}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              copyToClipboard(`${ipPublic}:${portPublic}`, "Connection info")
            }
            className="h-6 w-6 p-0"
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
      );
    },
  },
  {
    accessorKey: "credentials",
    header: "Credentials",
    size: 200,
    cell: ({ row }) => {
      const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied to clipboard`);
      };

      return (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              {row.original.domainAccountUsername}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(row.original.domainAccountUsername, "Username")}
              className="h-6 w-6 p-0"
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              ••••••••
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(row.original.domainAccountPassword, "Password")}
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
    size: 150,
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
              <div>
                Storage: {volumeSize} {volumeType}
              </div>
              {gpu && <div>GPU: {gpu}</div>}
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "typeVirtualDesktop",
    header: "OS Type",
    size: 100,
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
    accessorKey: "project",
    header: "Project",
    size: 120,
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      // This would need to be populated from the API response
      return (
        <span className="text-sm text-gray-600">
          {virtualDesktop.project ? `${virtualDesktop.project.name}` : "N/A"}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    size: 100,
    cell: ({ row }) => {
      const virtualDesktop = row.original;
      const { showAlert } = useAlertDialog();
      const [open, setOpen] = React.useState(false);
      const [fileName, setFileName] = React.useState("");
      const [username, setUsername] = React.useState("");

      const handleDownloadRdp = async () => {
        try {
          const trimmedUsername = username.trim();
          if (!trimmedUsername) {
            toast.error("Vui lòng nhập Username để tải RDP");
            return;
          }
          const res = await virtualDesktopService.downloadRdp({
            ipAddress: virtualDesktop.ipPublic,
            port: virtualDesktop.portPublic,
            username: trimmedUsername,
            fileName: fileName?.trim() ? fileName.trim() : undefined,
          });
          const blob = new Blob([res.data], { type: "application/x-rdp" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          const suggested = fileName?.trim()
            ? fileName.trim()
            : `${virtualDesktop.name}.rdp`;
          a.download = suggested.endsWith(".rdp")
            ? suggested
            : `${suggested}.rdp`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(url);
          toast.success("Downloading RDP file");
          setOpen(false);
        } catch (e: any) {
          const msg =
            e?.response?.data?.message ||
            e?.message ||
            "Failed to download RDP";
          toast.error(msg);
        }
      };

      const handleOpenNoVnc = async () => {
        try {
          const res = await openstackService.getNoVncUrl(
            virtualDesktop.idInstance
          );
          const url = res?.data?.result?.url;
          if (!url) {
            toast.error("Không lấy được liên kết noVNC");
            return;
          }
          window.open(url, "_blank", "noopener,noreferrer");
        } catch (e: any) {
          const msg =
            e?.response?.data?.message || e?.message || "Mở noVNC thất bại";
          toast.error(msg);
        }
      };

      return (
        <div className="flex items-center">
          <Dialog open={open} onOpenChange={setOpen}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={handleOpenNoVnc}
                  className="cursor-pointer"
                >
                  <ExternalLink className="h-3 w-3 mr-2" />
                  Open noVNC
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to={`/virtual-desktops/${virtualDesktop.id}/edit`}
                    className="cursor-pointer"
                  >
                    <Edit className="h-3 w-3 mr-2" />
                    Edit
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => setOpen(true)}
                  className="cursor-pointer"
                >
                  <Download className="h-3 w-3 mr-2" />
                  Download RDP
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                  onClick={() => {
                    showAlert({
                      title: "Xóa máy ảo?",
                      description: `Bạn chắc chắn muốn xóa ${virtualDesktop.name}?`,
                      confirmText: "Xóa",
                      cancelText: "Hủy",
                      variant: "destructive",
                      onConfirm: async () => {
                        try {
                          await openstackService.deleteInstance(
                            virtualDesktop.idInstance,
                            virtualDesktop.user.id
                          );
                          toast.success("Đã gửi yêu cầu xóa máy ảo");
                        } catch (e: any) {
                          const msg =
                            e?.response?.data?.message ||
                            e?.message ||
                            "Xóa thất bại";
                          toast.error(msg);
                        }
                      },
                    });
                  }}
                >
                  <Trash2 className="h-3 w-3 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Download RDP file</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="text-sm text-gray-600">
                  IP:{" "}
                  <span className="font-mono">
                    {virtualDesktop.ipPublic}:{virtualDesktop.portPublic}
                  </span>
                </div>
                <Input
                  placeholder="Username (bắt buộc, ví dụ: Administrator)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <Input
                  placeholder="Optional filename (e.g. my-desktop)"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleDownloadRdp} disabled={!username.trim()}>
                  Download
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      );
    },
  },
];
