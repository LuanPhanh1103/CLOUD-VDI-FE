import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { MainLayout } from "@/components/layout/main-layout";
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

export default function VirtualDesktopsPage() {
  const {
    virtualDesktops,
    fetchVirtualDesktops,
    deleteVirtualDesktop,
    isLoading,
    pagination,
    searchVirtualDesktops,
    filters,
    setFilters,
    resetPagination,
    searchVirtualDesktopsWithPagination,
  } = useVirtualDesktopsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  
  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(fetchVirtualDesktops);

  useEffect(() => {
    // Only fetch on component mount, not on pagination changes
    initialFetch(1, 10);
    
    // Load projects for filter
    const loadProjects = async () => {
      try {
        const response = await projectService.getProjects({ page: 1, limit: 100 });
        setProjects(response.data.result.data || []);
      } catch (error) {
        console.error('Failed to load projects:', error);
      }
    };
    loadProjects();
  }, [initialFetch]);

  // Effect to handle debounced search and project filter
  useEffect(() => {
    const filters: any = {};
    
    if (debouncedSearchTerm.trim() !== '') {
      filters.search = debouncedSearchTerm.trim();
    }
    
    if (selectedProjectId && selectedProjectId !== "all") {
      filters.projectId = selectedProjectId;
    }
    
    if (Object.keys(filters).length === 0) {
      fetchVirtualDesktops(1, pagination.limit);
      setFilters({});
    } else {
      searchVirtualDesktops(filters);
    }
  }, [debouncedSearchTerm, selectedProjectId, pagination.limit, fetchVirtualDesktops, searchVirtualDesktops, setFilters]);

  // Handle search input change with immediate response for empty values
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    
    // If user clears the search completely, immediately reset filters and fetch
    if (value.trim() === '') {
      setFilters({});
      fetchVirtualDesktops(1, pagination.limit);
    }
  }, [setFilters, fetchVirtualDesktops, pagination.limit]);

  const handleDeleteVirtualDesktop = useCallback(async (id: string) => {
    try {
      await deleteVirtualDesktop(id);
      toast.success("Virtual desktop deleted successfully");
      // Refresh current page after deletion
      fetchVirtualDesktops(pagination.page, pagination.limit);
    } catch (error:any) {
      toast.error("Failed to delete virtual desktop");
    }
  }, [deleteVirtualDesktop, fetchVirtualDesktops, pagination.page, pagination.limit]);

  // Create columns with delete handler
  const columns = createColumns({ onDelete: handleDeleteVirtualDesktop });

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedProjectId("all");
    setFilters({});
    fetchVirtualDesktops(1, pagination.limit);
  }, [setFilters, fetchVirtualDesktops, pagination.limit]);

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
      fetchVirtualDesktops(page, pagination.limit);
    } else {
      searchVirtualDesktopsWithPagination(filters, page, pagination.limit);
    }
  }, [debouncedSearchTerm, selectedProjectId, pagination.limit, searchVirtualDesktopsWithPagination, fetchVirtualDesktops]);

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
      fetchVirtualDesktops(1, pageSize);
    } else {
      searchVirtualDesktopsWithPagination(filters, 1, pageSize);
    }
  }, [debouncedSearchTerm, selectedProjectId, searchVirtualDesktopsWithPagination, fetchVirtualDesktops]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Virtual Desktops</h1>
            <p className="text-gray-600">
              Manage virtual desktop instances and configurations
            </p>
          </div>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter virtual desktops</CardDescription>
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
                : "List of all virtual desktop instances"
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
    </MainLayout>
  );
}
