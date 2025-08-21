import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useProjectsStore } from "@/stores/projects-store";
import { Filter, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { createProjectColumns } from "./columns";

export default function ProjectsPage() {
  const { projects, fetchProjects, deleteProject, isLoading, pagination, searchProjects, filters, setFilters } = useProjectsStore();
  const [searchTerm, setSearchTerm] = useState("");

  console.log(projects);
  useEffect(() => {
    fetchProjects(1, 10);
  }, [fetchProjects]);

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      toast.success("Project deleted successfully");
      fetchProjects(pagination.page, pagination.limit);
    } catch {
      toast.error("Failed to delete project");
    }
  };

  const columns = createProjectColumns({ onDelete: handleDelete });

  const handleSearch = () => {
    if (searchTerm.trim() === "") {
      fetchProjects(1, pagination.limit);
      return;
    }
    const newFilters = { ...filters, search: searchTerm };
    searchProjects(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({});
    fetchProjects(1, pagination.limit);
  };

  const handlePageChange = (page: number) => {
    fetchProjects(page, pagination.limit);
  };

  const handlePageSizeChange = (pageSize: number) => {
    fetchProjects(1, pageSize);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-600">Manage projects and members</p>
          </div>
          <Button asChild>
            <Link to="/projects/add">
              <Plus className="h-4 w-4 mr-2" />
              Add Project
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-10"
                />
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
            <CardDescription>List of all projects</CardDescription>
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
    </MainLayout>
  );
}


