import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useVirtualDesktopsStore } from '@/stores/virtual-desktops-store';
import { VirtualDesktop } from '@/types/vitural-desktop';
import { ArrowLeft, Copy, ExternalLink, Monitor, Settings, Trash2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { openstackService } from '@/lib/services/openstackService';
import { useAlertDialog } from '@/components/providers/alert-provider';

export default function VirtualDesktopDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getVirtualDesktopById } = useVirtualDesktopsStore();
  const [virtualDesktop, setVirtualDesktop] = useState<VirtualDesktop | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showAlert } = useAlertDialog();

  useEffect(() => {
    const loadVirtualDesktop = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const vd = await getVirtualDesktopById(id);
        setVirtualDesktop(vd);
      } catch (error) {
        console.error('Failed to load virtual desktop:', error);
        toast.error('Failed to load virtual desktop details');
      } finally {
        setIsLoading(false);
      }
    };

    loadVirtualDesktop();
  }, [id, getVirtualDesktopById]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleConnect = async () => {
    if (!virtualDesktop) return;
    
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

  const handleDelete = () => {
    if (!virtualDesktop) return;
    showAlert({
      title: 'Xóa máy ảo?',
      description: `Bạn chắc chắn muốn xóa ${virtualDesktop.name}?`,
      confirmText: 'Xóa',
      cancelText: 'Hủy',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          await openstackService.deleteInstance(virtualDesktop.idInstance, virtualDesktop.user.id);
          toast.success('Đã gửi yêu cầu xóa máy ảo');
          navigate('/vdesktops');
        } catch (e: any) {
          const msg = e?.response?.data?.message || e?.message || 'Xóa thất bại';
          toast.error(msg);
        }
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/vdesktops')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Virtual Desktops
          </Button>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-500">Loading virtual desktop details...</p>
        </div>
      </div>
    );
  }

  if (!virtualDesktop) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/vdesktops')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Virtual Desktops
          </Button>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-500">Virtual desktop not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/vdesktops')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Virtual Desktops
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{virtualDesktop.name}</h1>
            <p className="text-gray-600">Virtual Desktop Details</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate(`/virtual-desktops/${virtualDesktop.id}/edit`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button onClick={handleConnect}>
            <ExternalLink className="h-4 w-4 mr-2" />
            Connect
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Connection Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Connection Information
            </CardTitle>
            <CardDescription>
              Use these details to connect to your virtual desktop
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Public IP & Port</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.ipPublic}:{virtualDesktop.portPublic}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(`${virtualDesktop.ipPublic}:${virtualDesktop.portPublic}`, 'Connection info')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Local IP & Port</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.ipLocal}:{virtualDesktop.portLocal}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(`${virtualDesktop.ipLocal}:${virtualDesktop.portLocal}`, 'Local connection info')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Domain Name</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.domainName}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(virtualDesktop.domainName, 'Domain name')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Domain OU</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.domainOu}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(virtualDesktop.domainOu, 'Domain OU')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Domain Account Username</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.domainAccountUsername}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(virtualDesktop.domainAccountUsername, 'Domain account username')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Domain Account Password</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-gray-100 rounded text-sm font-mono">
                  {virtualDesktop.domainAccountPassword}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(virtualDesktop.domainAccountPassword, 'Domain account password')}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Instance ID</label>
              <code className="block p-2 bg-gray-100 rounded text-sm font-mono">
                {virtualDesktop.idInstance}
              </code>
            </div>
          </CardContent>
        </Card>

        {/* Specifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Specifications
            </CardTitle>
            <CardDescription>
              Hardware and software configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">CPU</label>
                <p className="text-sm text-gray-900">{virtualDesktop.cpu}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">RAM</label>
                <p className="text-sm text-gray-900">{virtualDesktop.ram}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Storage</label>
                <p className="text-sm text-gray-900">{virtualDesktop.volumeSize} {virtualDesktop.volumeType}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">GPU</label>
                <div className="flex items-center gap-2">
                  <Badge variant={virtualDesktop.hasGPU === "YES" ? "default" : "secondary"}>
                    {virtualDesktop.hasGPU === "YES" ? "Yes" : "No"}
                  </Badge>
                  {virtualDesktop.gpu && (
                    <span className="text-sm text-gray-600">({virtualDesktop.gpu})</span>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-x-2">
              <label className="text-sm font-medium text-gray-700">Operating System</label>
              <Badge variant="outline" className="mt-1">
                {virtualDesktop.typeVirtualDesktop || 'N/A'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Connection Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Connection Instructions</CardTitle>
          <CardDescription>
            How to connect to your virtual desktop
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Ownership & Project */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">User</label>
              <p className="text-sm text-gray-900 mt-1">
                {virtualDesktop.user ? `${virtualDesktop.user.firstName} ${virtualDesktop.user.lastName} (@${virtualDesktop.user.username})` : 'N/A'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Project</label>
              <p className="text-sm text-gray-900 mt-1">
                {virtualDesktop.project ? `${virtualDesktop.project.name}` : 'N/A'}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Windows (Remote Desktop Connection)</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
              <li>Open Remote Desktop Connection (mstsc.exe)</li>
              <li>Enter the IP address and port: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.ipPublic}:{virtualDesktop.portPublic}</code> (or local: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.ipLocal}:{virtualDesktop.portLocal}</code>)</li>
              <li>Click "Connect" and enter the domain credentials when prompted:
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>Username: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountUsername}</code></li>
                  <li>Password: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountPassword}</code></li>
                  <li>Domain: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainName}</code></li>
                </ul>
              </li>
              <li>Or click the "Connect" button above to download an RDP file</li>
            </ol>
          </div>

          <div>
            <h4 className="font-medium mb-2">macOS (Microsoft Remote Desktop)</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
              <li>Install Microsoft Remote Desktop from the App Store</li>
              <li>Add a new PC with IP: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.ipPublic}</code> and port: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.portPublic}</code> (or local IP/port)</li>
              <li>Connect and enter the domain credentials when prompted:
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>Username: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountUsername}</code></li>
                  <li>Password: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountPassword}</code></li>
                  <li>Domain: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainName}</code></li>
                </ul>
              </li>
            </ol>
          </div>

          <div>
            <h4 className="font-medium mb-2">Linux (Remmina or similar)</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
              <li>Install Remmina or another RDP client</li>
              <li>Create a new RDP connection with server: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.ipPublic}:{virtualDesktop.portPublic}</code> (or local)</li>
              <li>Connect and enter the domain credentials when prompted:
                <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                  <li>Username: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountUsername}</code></li>
                  <li>Password: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainAccountPassword}</code></li>
                  <li>Domain: <code className="bg-gray-100 px-1 rounded">{virtualDesktop.domainName}</code></li>
                </ul>
              </li>
            </ol>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Details */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Details</CardTitle>
          <CardDescription>All fields returned by the API</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">ID</label>
              <p className="text-sm text-gray-900 break-all">{virtualDesktop.id}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Instance ID</label>
              <p className="text-sm text-gray-900 break-all">{virtualDesktop.idInstance}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Region</label>
              <p className="text-sm text-gray-900">{virtualDesktop.region}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">GPU Enabled</label>
              <p className="text-sm text-gray-900">{virtualDesktop.hasGPU}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Volume</label>
              <p className="text-sm text-gray-900">{virtualDesktop.volumeSize} {virtualDesktop.volumeType}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">CPU</label>
              <p className="text-sm text-gray-900">{virtualDesktop.cpu}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">RAM</label>
              <p className="text-sm text-gray-900">{virtualDesktop.ram}</p>
            </div>
            {virtualDesktop.gpu && (
              <div>
                <label className="text-sm font-medium text-gray-700">GPU</label>
                <p className="text-sm text-gray-900">{virtualDesktop.gpu}</p>
              </div>
            )}
            {virtualDesktop.typeVirtualDesktop && (
              <div>
                <label className="text-sm font-medium text-gray-700">OS</label>
                <p className="text-sm text-gray-900">{virtualDesktop.typeVirtualDesktop}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
