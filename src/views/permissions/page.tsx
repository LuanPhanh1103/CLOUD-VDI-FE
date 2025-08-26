import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePermissionsStore } from "@/stores/permissions-store";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { Filter, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createPermissionColumns } from "./columns";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionSchema, type PermissionFormData } from "@/lib/validations";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAlertDialog } from "@/components/providers/alert-provider";
import { usePermissions } from "@/hooks/usePermissions";

export default function PermissionsPage() {
  const { permissions, fetchData, deletePermission, isLoading, pagination, filters, setFilters, updatePermission, createPermission } = usePermissionsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingOriginalName, setEditingOriginalName] = useState<string | null>(null);
  const defaultValues = useMemo<PermissionFormData>(() => ({ name: "", description: "" }), []);
  const form = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues,
  });
  const { reset } = form;

  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(fetchData);

  useEffect(() => {
    initialFetch(1, 10);
  }, [initialFetch]);

  // Effect to handle debounced search
  useEffect(() => {
    // If search term is empty (including after clearing), fetch permissions without filters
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
  const { canCreate } = usePermissions();

  const handleDelete = useCallback(async (name: string) => {
    showAlert({
      title: "Delete Permission",
      description: `Are you sure you want to delete permission "${name}"? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "destructive",
              onConfirm: async () => {
          try {
            await deletePermission(name);
            toast.success("Permission deleted successfully");
            fetchData(pagination.page, pagination.limit);
          } catch (error: any) {
            console.error("Error deleting permission:", error);
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete permission";
            toast.error(errorMessage);
          }
        },
    });
  }, [showAlert, deletePermission, fetchData, pagination.page, pagination.limit]);

  const onEdit = useCallback((permission: any) => {
    setIsEdit(true);
    setEditingOriginalName(permission.name);
    reset({ name: permission.name, description: permission.description ?? "" });
    setOpen(true);
  }, [reset]);

  const columns = createPermissionColumns({ onDelete: handleDelete, onEdit });

  // Handle search input change with immediate response for empty values
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    
    // If user clears the search completely, immediately reset filters and fetch
    if (value.trim() === '') {
      setFilters({});
      fetchData(1, pagination.limit);
    }
  }, [setFilters, fetchData, pagination.limit]);

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setFilters({});
    fetchData(1, pagination.limit);
  }, [setFilters, fetchData, pagination.limit]);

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

  const handleAddPermission = useCallback(() => { 
    setIsEdit(false); 
    setEditingOriginalName(null); 
    reset(defaultValues); 
    setOpen(true); 
  }, [reset, defaultValues]);

  const handleFormSubmit = useCallback(async (data: PermissionFormData) => {
    if (isEdit && editingOriginalName) {
      await updatePermission(editingOriginalName, data);
    } else {
      await createPermission(data);
    }
    setOpen(false);
    fetchData(pagination.page, pagination.limit);
  }, [isEdit, editingOriginalName, updatePermission, createPermission, fetchData, pagination.page, pagination.limit]);

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Permissions</h1>
            <p className="text-gray-600">Manage system permissions</p>
          </div>
          {canCreate('permission') && (
            <Button onClick={handleAddPermission}>
              <Plus className="h-4 w-4 mr-2" />
              Add Permission
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search permissions..."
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
            <CardTitle>Permissions ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' 
                ? `Search results for "${debouncedSearchTerm}"` 
                : "List of all permissions"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading permissions...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={permissions} />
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

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEdit ? "Edit Permission" : "Add Permission"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleFormSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Permission Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter permission name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter description" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={form.formState.isSubmitting}>Cancel</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? (isEdit ? 'Saving...' : 'Creating...') : (isEdit ? 'Save Changes' : 'Create Permission')}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}



