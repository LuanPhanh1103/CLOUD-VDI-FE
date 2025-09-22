import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVirtualDesktopsStore } from "@/stores/virtual-desktops-store";
import { useDebounce } from "@/hooks/useDebounce";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { Filter, Monitor, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { createColumns } from "./columns";
import { projectService } from "@/lib/services/projectService";
import { Project } from "@/types/project";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VirtualDesktopActionDialog } from "./VirtualDesktopActionDialog";
import { VirtualDesktop } from "@/types/vitural-desktop";
import { virtualDesktopService } from "@/lib/services/virtualDesktopService";
import { useJobStatus } from "@/hooks/useJobStatus";
import { useAlertDialog } from "@/components/providers/alert-provider";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";
import { useRegionStore } from "@/stores/region-store";

export default function VirtualDesktopsPage() {
  const {
    virtualDesktops,
    fetchData,
    deleteVirtualDesktop,
    isLoading,
    pagination,
    filters,
    setFilters,
    resetPagination,
  } = useVirtualDesktopsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  
  // Action dialog states
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<'config' | 'install'>('config');
  const [selectedVirtualDesktop, setSelectedVirtualDesktop] = useState<VirtualDesktop | null>(null);
  
  // Job status management
  const { jobStatuses, addJob } = useJobStatus();
  const { jobStatuses: provisionJobStatuses } = useProvisionJobStatus();
  const { currentRegion } = useRegionStore();
  
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await projectService.getProjects({ page: 1, limit: 100 });
        setProjects(response.data.result.data || []);
      } catch (error) {
        console.error('Failed to load projects:', error);
      }
    };
    loadProjects();
  }, []);

  useEffect(() => {
    const filters: any = {};
    
    if (debouncedSearchTerm.trim() !== '') {
      filters.search = debouncedSearchTerm.trim();
    }
    
    if (selectedProjectId && selectedProjectId !== "all") {
      filters.projectId = selectedProjectId;
    }
    
    if (Object.keys(filters).length === 0) {
      fetchData(1, pagination.limit);
      setFilters({});
    } else {
      fetchData(1, pagination.limit, filters);
    }
  }, [debouncedSearchTerm, selectedProjectId, fetchData, setFilters]);

  // Refetch when region changes
  useEffect(() => {
    const filters: any = {};
    if (debouncedSearchTerm.trim() !== '') filters.search = debouncedSearchTerm.trim();
    if (selectedProjectId && selectedProjectId !== "all") filters.projectId = selectedProjectId;
    if (Object.keys(filters).length === 0) {
      fetchData(1, pagination.limit);
    } else {
      fetchData(1, pagination.limit, filters);
    }
  }, [currentRegion]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    
    if (value.trim() === '') {
      setFilters({});
      fetchData(1, pagination.limit);
    }
  }, [setFilters, fetchData]);

  const { showAlert } = useAlertDialog();

  const handleDeleteVirtualDesktop = useCallback(async (id: string) => {
    showAlert({
      title: "Delete Virtual Desktop",
      description: "Are you sure you want to delete this virtual desktop? This action cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "destructive",
      onConfirm: async () => {
        try {
          await deleteVirtualDesktop(id);
          toast.success("Virtual desktop deleted successfully");
          fetchData(pagination.page, pagination.limit);
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete virtual desktop";
          toast.error(errorMessage);
        }
      },
    });
  }, [showAlert, deleteVirtualDesktop, fetchData, pagination.page, pagination.limit]);

  // Handle config action
  const handleConfigAction = useCallback((virtualDesktop: VirtualDesktop) => {
    setActionType('config');
    setSelectedVirtualDesktop(virtualDesktop);
    setIsActionDialogOpen(true);
  }, []);

  // Handle install action
  const handleInstallAction = useCallback((virtualDesktop: VirtualDesktop) => {
    setActionType('install');
    setSelectedVirtualDesktop(virtualDesktop);
    setIsActionDialogOpen(true);
  }, []);

  // Handle action submission
  const handleActionSubmit = useCallback(async (data: any) => {
    if (!selectedVirtualDesktop) return;
    
    try {
      const response = await virtualDesktopService.createJob(data);
      const jobId = response.data.result;
      
      if (jobId) {
        // Add job to tracking
        addJob(selectedVirtualDesktop.id, jobId);
        
        if (actionType === 'config') {
          toast.success("Virtual desktop configuration started successfully");
        } else {
          toast.success("Application installation started successfully");
        }
        
        // Refresh the data
        fetchData(pagination.page, pagination.limit);
      } else {
        toast.error("Failed to create job - no job ID returned");
      }
    } catch (error: any) {
      console.error(`Failed to ${actionType} virtual desktop:`, error);
      const errorMessage = error?.response?.data?.message || error?.message || `Failed to ${actionType} virtual desktop`;
      toast.error(errorMessage);
    }
  }, [actionType, selectedVirtualDesktop, addJob, fetchData, pagination.page, pagination.limit]);

  // Create columns with all handlers and job statuses
  const columns = createColumns({
    onDelete: handleDeleteVirtualDesktop,
    onConfig: handleConfigAction,
    onInstall: handleInstallAction,
    jobStatuses,
    provisionJobStatuses
  });

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedProjectId("all");
    setFilters({});
    fetchData(1, pagination.limit);
  }, [setFilters, fetchData]);

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    const filters: any = {};
    
    if (debouncedSearchTerm.trim() !== '') {
      filters.search = debouncedSearchTerm.trim();
    }
    
    if (selectedProjectId && selectedProjectId !== "all") {
      filters.projectId = selectedProjectId;
    }
    
    if (Object.keys(filters).length === 0) {
      fetchData(page, pagination.limit);
    } else {
      fetchData(page, pagination.limit, filters);
    }
  }, [debouncedSearchTerm, selectedProjectId, pagination.limit, fetchData]);

  // Handle page size change
  const handlePageSizeChange = useCallback((pageSize: number) => {
    const filters: any = {};
    
    if (debouncedSearchTerm.trim() !== '') {
      filters.search = debouncedSearchTerm.trim();
    }
    
    if (selectedProjectId && selectedProjectId !== "all") {
      filters.projectId = selectedProjectId;
    }
    
    if (Object.keys(filters).length === 0) {
      fetchData(1, pageSize);
    } else {
      fetchData(1, pageSize, filters);
    }
  }, [debouncedSearchTerm, selectedProjectId, fetchData]);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Virtual Desktops Admin</h1>
            <p className="text-gray-600">
              Manage virtual desktop instances and configurations
            </p>
          </div>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter Virtual Desktops Admin</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search Virtual Desktops Admin by name"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10"
                />
                {searchTerm && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className="text-xs text-gray-400">
                      {debouncedSearchTerm !== searchTerm ? "Typing..." : "Searching..."}
                    </span>
                  </div>
                )}
              </div>

                             <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                 <SelectTrigger className="w-48">
                   <SelectValue placeholder="Filter by Project" />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">All Projects</SelectItem>
                   {projects.map((project) => (
                     <SelectItem key={project.id} value={project.id}>
                       {project.name}
                     </SelectItem>
                   ))}
                 </SelectContent>
               </Select>

              <Button variant="outline" onClick={handleClearFilters}>
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Virtual Desktops Admin Table */}
        <Card>
          <CardHeader>
            <CardTitle>Virtual Desktops Admin ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' || (selectedProjectId && selectedProjectId !== "all")
                ? `Search results${debouncedSearchTerm.trim() !== '' ? ` for "${debouncedSearchTerm}"` : ''}${selectedProjectId && selectedProjectId !== "all" ? ` in project "${projects.find(p => p.id === selectedProjectId)?.name}"` : ''}`
                : "List of all virtual desktop instances"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading Virtual Desktops Admin...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={virtualDesktops} />

                {/* Pagination */}
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.total}
                  pageSize={pagination.limit}
                  onPageChange={handlePageChange}
                  onPageSizeChange={handlePageSizeChange}
                  pageSizeOptions={[10, 20, 50, 100]}
                  showPageSizeSelector={true}
                  showTotalItems={true}
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Action Dialog */}
      <VirtualDesktopActionDialog
        isOpen={isActionDialogOpen}
        onClose={() => setIsActionDialogOpen(false)}
        actionType={actionType}
        virtualDesktop={selectedVirtualDesktop}
        onSubmit={handleActionSubmit}
      />
    </>
  );
}
