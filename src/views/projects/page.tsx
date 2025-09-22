import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useProjectsStore } from "@/stores/projects-store";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { Filter, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { createProjectColumns } from "./columns";
import { useAlertDialog } from "@/components/providers/alert-provider";
import { useRegionStore } from "@/stores/region-store";
import { usePermissions } from "@/hooks/usePermissions";

export default function ProjectsPage() {
  const { projects, fetchData, deleteProject, isLoading, pagination, filters, setFilters } = useProjectsStore();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(fetchData);

  useEffect(() => {
    initialFetch(1, 10);
  }, [initialFetch]);

  // Effect to handle debounced search
  useEffect(() => {
    // If search term is empty (including after clearing), fetch projects without filters
    if (debouncedSearchTerm.trim() === '') {
      fetchData(1, pagination.limit);
      setFilters({});
    } else {
      // If search term exists, search with backend
      const newFilters = { search: debouncedSearchTerm.trim() };
      fetchData(1, pagination.limit, newFilters);
    }
  }, [debouncedSearchTerm, fetchData, setFilters]);

  const { showAlert } = useAlertDialog();
  const { canCreateProjects } = usePermissions();
  const { currentRegion } = useRegionStore();

  const handleDelete = useCallback(async (id: string) => {
    showAlert({
      title: "Delete Project",
      description: "Are you sure you want to delete this project? This action cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "destructive",
              onConfirm: async () => {
          try {
            await deleteProject(id);
            toast.success("Project deleted successfully");
            fetchData(pagination.page, pagination.limit);
          } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete project";
            toast.error(errorMessage);
          }
        },
    });
  }, [showAlert, deleteProject, fetchData, pagination.page, pagination.limit]);

  const handleAddMember = useCallback((projectId: string) => {
    navigate(`/projects/${projectId}/members`);
  }, [navigate]);

  const columns = createProjectColumns({ onDelete: handleDelete, onAddMember: handleAddMember });

  // Handle search input change with immediate response for empty values
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    
    // If user clears the search completely, immediately reset filters and fetch
    if (value.trim() === '') {
      setFilters({});
      fetchData(1, pagination.limit);
    }
  }, [setFilters, fetchData]);

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setFilters({});
    fetchData(1, pagination.limit);
  }, [setFilters, fetchData]);

  const handlePageChange = useCallback((page: number) => {
    // When changing pages, maintain current search filters
    if (debouncedSearchTerm.trim() !== '') {
      const currentFilters = { search: debouncedSearchTerm.trim() };
      fetchData(page, pagination.limit, currentFilters);
    } else {
      fetchData(page, pagination.limit);
    }
  }, [debouncedSearchTerm, pagination.limit, fetchData]);

  const handlePageSizeChange = useCallback((pageSize: number) => {
    // Reset to page 1 when changing page size
    if (debouncedSearchTerm.trim() !== '') {
      const currentFilters = { search: debouncedSearchTerm.trim() };
      fetchData(1, pageSize, currentFilters);
    } else {
      fetchData(1, pageSize);
    }
  }, [debouncedSearchTerm, fetchData]);

  // Refetch when region changes
  useEffect(() => {
    if (debouncedSearchTerm.trim() !== '') {
      const currentFilters = { search: debouncedSearchTerm.trim() } as any;
      fetchData(1, pagination.limit, currentFilters);
    } else {
      fetchData(1, pagination.limit);
    }
  }, [currentRegion]);

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-600">Manage projects and members</p>
          </div>
          {canCreateProjects() && (
            <Button asChild>
              <Link to="/projects/add">
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </Link>
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search projects..."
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

              <Button variant="outline" onClick={handleClearFilters}>
                <Filter className="h-4 w-4 mr-2" />
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projects ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' 
                ? `Search results for "${debouncedSearchTerm}"` 
                : "List of all projects"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading projects...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={projects} />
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
    </>
  );
}


