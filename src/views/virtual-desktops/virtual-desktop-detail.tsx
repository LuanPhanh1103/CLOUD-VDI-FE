import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, Monitor, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MainLayout } from '@/components/layout/main-layout';
import { useVirtualDesktopsStore } from '@/stores/virtual-desktops-store';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function VirtualDesktopDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getVirtualDesktopById, deleteVirtualDesktop } = useVirtualDesktopsStore();
  const [virtualDesktop, setVirtualDesktop] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadVirtualDesktop = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await getVirtualDesktopById(id);
        if (data) {
          setVirtualDesktop(data);
        }
      } catch (error: any) {
        toast.error('Failed to load virtual desktop details');
        navigate('/virtual-desktops');
      } finally {
        setIsLoading(false);
      }
    };

    loadVirtualDesktop();
  }, [id, getVirtualDesktopById, navigate]);

  const handleDelete = async () => {
    if (!id) return;
    
    try {
      setIsDeleting(true);
      await deleteVirtualDesktop(id);
      toast.success('Virtual desktop deleted successfully');
      navigate('/virtual-desktops');
    } catch (error: any) {
      toast.error('Failed to delete virtual desktop');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading virtual desktop...</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!virtualDesktop) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-gray-500">Virtual desktop not found</p>
            <Button onClick={() => navigate('/virtual-desktops')} className="mt-4">
              Back to Virtual Desktops
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/virtual-desktops')}
              className="w-10 h-10"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{virtualDesktop.name}</h1>
              <p className="text-gray-600">
                Virtual Desktop Instance Details
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => navigate(`/virtual-desktops/${id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Virtual Desktop</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{virtualDesktop.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Delete'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Virtual Desktop Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Monitor className="h-5 w-5" />
                <span>Basic Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Name</label>
                  <p className="text-sm text-gray-900">{virtualDesktop.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Instance ID</label>
                  <p className="text-sm text-gray-900 font-mono">{virtualDesktop.idInstance}</p>
                </div>
                <div className='flex flex-col gap-1'>
                  <label className="text-sm font-medium text-gray-500">GPU Support</label>
                  <Badge variant={virtualDesktop.hasGPU === "YES" ? "default" : "secondary"}>
                    {virtualDesktop.hasGPU === "YES" ? "Yes" : "No"}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Volume Type</label>
                  <p className="text-sm text-gray-900">{virtualDesktop.volumeType}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Network Information */}
          <Card>
            <CardHeader>
              <CardTitle>Network Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Local IP</label>
                  <p className="text-sm text-gray-900 font-mono">{virtualDesktop.ipLocal}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Public IP</label>
                  <p className="text-sm text-gray-900 font-mono">{virtualDesktop.ipPublic}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Local Port</label>
                  <p className="text-sm text-gray-900 font-mono">{virtualDesktop.portLocal}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Public Port</label>
                  <p className="text-sm text-gray-900 font-mono">{virtualDesktop.portPublic}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specifications */}
          <Card>
            <CardHeader>
              <CardTitle>Hardware Specifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">CPU</label>
                  <p className="text-sm text-gray-900">{virtualDesktop.cpu}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">RAM</label>
                  <p className="text-sm text-gray-900">{virtualDesktop.ram}</p>
                </div>
                {virtualDesktop.gpu && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">GPU</label>
                    <p className="text-sm text-gray-900">{virtualDesktop.gpu}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-500">Volume Size</label>
                  <p className="text-sm text-gray-900">{virtualDesktop.volumeSize}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User and Project */}
          <Card>
            <CardHeader>
              <CardTitle>Assignment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Assigned User</label>
                {virtualDesktop.user ? (
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-green-600">
                        {virtualDesktop.user.firstName?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {virtualDesktop.user.firstName} {virtualDesktop.user.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{virtualDesktop.user.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No user assigned</p>
                )}
              </div>
              
              <div className='flex flex-col gap-1'>
                <label className="text-sm font-medium text-gray-500">Project</label>
                {virtualDesktop.project ? (
                  <Badge variant="outline" className="mt-1">
                    {virtualDesktop.project.name}
                  </Badge>
                ) : (
                  <p className="text-sm text-gray-500">No project assigned</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
