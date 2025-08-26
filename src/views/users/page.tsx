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
import { useDebounce } from "@/hooks/useDebounce";
import {
  useInitialFetch,
  useOptimizedPagination,
} from "@/hooks/useInitialFetch";
import { useUsersStore } from "@/stores/users-store";
import { Filter, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { createColumns } from "./columns";
import { useAlertDialog } from "@/components/providers/alert-provider";
import { usePermissions } from "@/hooks/usePermissions";

export default function UsersPage() {
  const {
    users,
    fetchData,
    deleteUser,
    isLoading,
    pagination,
    filters,
    setFilters,
    resetPagination,
  } = useUsersStore();

  const [searchTerm, setSearchTerm] = useState("");

  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(fetchData);

  // Use optimized pagination hook
  const {
    handlePageChange: optimizedPageChange,
    handlePageSizeChange: optimizedPageSizeChange,
    handleSearch: optimizedSearch,
  } = useOptimizedPagination(fetchData);

  useEffect(() => {
    // Only fetch on component mount, not on pagination changes
    initialFetch(1, 10);
  }, [initialFetch]);

  // Effect to handle debounced search
  useEffect(() => {
    optimizedSearch(debouncedSearchTerm, pagination.limit);
    if (debouncedSearchTerm.trim() === "") {
      setFilters({});
    }
  }, [debouncedSearchTerm, optimizedSearch, setFilters]);

  // Handle search input change with immediate response for empty values
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value);

      // If user clears the search completely, immediately reset filters and fetch
      if (value.trim() === "") {
        setFilters({});
        optimizedSearch("", pagination.limit);
      }
    },
    [setFilters, optimizedSearch, pagination.limit]
  );

  const { showAlert } = useAlertDialog();
  const { canCreateUsers } = usePermissions();

  const handleDeleteUser = useCallback(
    async (userId: string) => {
      showAlert({
        title: "Delete User",
        description: "Are you sure you want to delete this user? This action cannot be undone.",
        confirmText: "Delete",
        cancelText: "Cancel",
        variant: "destructive",
        onConfirm: async () => {
          try {
            await deleteUser(userId);
            toast.success("User deleted successfully");
            fetchData(pagination.page, pagination.limit);
          } catch (error: any) {
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete user";
            toast.error(errorMessage);
          }
        },
      });
    },
    [showAlert, deleteUser, fetchData, pagination.page, pagination.limit]
  );

  // Create columns with delete handler
  const columns = createColumns({ onDelete: handleDeleteUser });

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setFilters({});
    optimizedSearch("", pagination.limit);
  }, [setFilters, optimizedSearch, pagination.limit]);

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      optimizedPageChange(page, pagination.limit, debouncedSearchTerm);
    },
    [optimizedPageChange, pagination.limit, debouncedSearchTerm]
  );

  // Handle page size change
  const handlePageSizeChange = useCallback(
    (pageSize: number) => {
      optimizedPageSizeChange(pageSize, debouncedSearchTerm);
    },
    [optimizedPageSizeChange, debouncedSearchTerm]
  );

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-gray-600">
              Manage user accounts and permissions
            </p>
          </div>
          {canCreateUsers() && (
            <Button asChild>
              <Link to="/users/add">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Link>
            </Button>
          )}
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
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10"
                />
                {searchTerm && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className="text-xs text-gray-400">
                      {debouncedSearchTerm !== searchTerm
                        ? "Typing..."
                        : "Searching..."}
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
              {debouncedSearchTerm.trim() !== ""
                ? `Search results for "${debouncedSearchTerm}"`
                : "List of all registered users"}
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
    </>
  );
}
