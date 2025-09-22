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
import { Filter, Monitor, Search, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { createColumns } from "./columns";
import { projectService } from "@/lib/services/projectService";
import { Project } from "@/types/project";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";
import { ProvisionJobsPanel } from "./ProvisionJobsPanel";
import { useRegionStore } from "@/stores/region-store";

export default function VDesktopsPage() {
  const {
    virtualDesktops,
    fetchData,
    isLoading,
    pagination,
    filters,
    setFilters,
  } = useVirtualDesktopsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  
  const navigate = useNavigate();
  
  // Provision job status management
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

  // Create columns for readonly view (no admin actions)
  const columns = createColumns({ 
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
            <h1 className="text-2xl font-bold text-gray-900">My Virtual Desktops</h1>
            <p className="text-gray-600">
              Manage your virtual desktop instances
            </p>
          </div>
          <Button onClick={() => navigate('/vdesktops/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Virtual Desktop
          </Button>
        </div>

        {/* Provision Jobs Panel */}
        <ProvisionJobsPanel
          onJobCompleted={() => {
            const currentFilters: any = {};
            if (debouncedSearchTerm.trim() !== '') {
              currentFilters.search = debouncedSearchTerm.trim();
            }
            if (selectedProjectId && selectedProjectId !== "all") {
              currentFilters.projectId = selectedProjectId;
            }
            if (Object.keys(currentFilters).length === 0) {
              fetchData(pagination.page, pagination.limit);
            } else {
              fetchData(pagination.page, pagination.limit, currentFilters);
            }
          }}
        />

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter your virtual desktops</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search virtual desktops by name"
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

        {/* Virtual Desktops Table */}
        <Card>
          <CardHeader>
            <CardTitle>Virtual Desktops ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' || (selectedProjectId && selectedProjectId !== "all")
                ? `Search results${debouncedSearchTerm.trim() !== '' ? ` for "${debouncedSearchTerm}"` : ''}${selectedProjectId && selectedProjectId !== "all" ? ` in project "${projects.find(p => p.id === selectedProjectId)?.name}"` : ''}`
                : "List of your virtual desktop instances"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading virtual desktops...</p>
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

      {/* Creation moved to dedicated page */}
    </>
  );
}
