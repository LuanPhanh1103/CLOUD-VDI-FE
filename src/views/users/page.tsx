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
import { useDebounce } from "@/hooks/useDebounce";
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
    searchUsersWithPagination,
  } = useUsersStore();
  console.log(pagination);

  const [searchTerm, setSearchTerm] = useState("");
  
  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    // Only fetch on component mount, not on pagination changes
    fetchUsers(1, 10);
  }, [fetchUsers]);

  // Effect to handle debounced search
  useEffect(() => {
    if (debouncedSearchTerm.trim() === '') {
      // If search is empty, fetch users without filters
      fetchUsers(1, pagination.limit);
      setFilters({});
    } else {
      // If search term exists, search with backend
      const newFilters = { search: debouncedSearchTerm };
      searchUsers(newFilters);
    }
  }, [debouncedSearchTerm, pagination.limit, fetchUsers, searchUsers, setFilters]);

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

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({});
    fetchUsers(1, pagination.limit);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    // When changing pages, maintain current search filters
    if (debouncedSearchTerm.trim() !== '') {
      const currentFilters = { search: debouncedSearchTerm };
      searchUsersWithPagination(currentFilters, page, pagination.limit);
    } else {
      fetchUsers(page, pagination.limit);
    }
  };

  // Handle page size change
  const handlePageSizeChange = (pageSize: number) => {
    // Reset to page 1 when changing page size
    if (debouncedSearchTerm.trim() !== '') {
      const currentFilters = { search: debouncedSearchTerm };
      searchUsersWithPagination(currentFilters, 1, pageSize);
    } else {
      fetchUsers(1, pageSize);
    }
  };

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
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users by name, email, or username..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' 
                ? `Search results for "${debouncedSearchTerm}"` 
                : "List of all registered users"
              }
            </CardDescription>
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
