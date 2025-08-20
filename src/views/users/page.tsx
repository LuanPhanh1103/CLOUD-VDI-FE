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
import { useUsersStore } from "@/stores/users-store";
import { Filter, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { createColumns } from "./columns";

export default function UsersPage() {
  const {
    users,
    fetchUsers,
    deleteUser,
    isLoading,
    pagination,
    searchUsers,
    filters,
    setFilters,
    resetPagination,
  } = useUsersStore();
  console.log(pagination);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    // Only fetch on component mount, not on pagination changes
    fetchUsers(1, 10);
  }, [fetchUsers]);

  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteUser(userId);
      toast.success("User deleted successfully");
      // Refresh current page after deletion
      fetchUsers(pagination.page, pagination.limit);
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  // Create columns with delete handler
  const columns = createColumns({ onDelete: handleDeleteUser });

  const handleSearch = () => {
    if (searchTerm.trim() === '') {
      // If search is empty, just fetch users without filters
      fetchUsers(1, pagination.limit);
      return;
    }
    
    const newFilters = { ...filters, search: searchTerm };
    searchUsers(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({});
    fetchUsers(1, pagination.limit);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    fetchUsers(page, pagination.limit);
  };

  // Handle page size change
  const handlePageSizeChange = (pageSize: number) => {
    // Reset to page 1 when changing page size
    fetchUsers(1, pageSize);
  };

  // Search is handled by backend, so we don't need local filtering

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-gray-600">
              Manage user accounts and permissions
            </p>
          </div>
          <Button asChild>
            <Link to="/users/add">
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Link>
          </Button>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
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

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users ({pagination.total})</CardTitle>
            <CardDescription>List of all registered users</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading users...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={users} />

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
