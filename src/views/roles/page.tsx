import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRolesStore } from "@/stores/roles-store";
import { usePermissionsStore } from "@/stores/permissions-store";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { useDebounce } from "@/hooks/useDebounce";
import { Filter, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createRoleColumns } from "./columns";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roleSchema, type RoleFormData } from "@/lib/validations";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MultiSelect } from "@/components/ui/multi-select";
import { useAlertDialog } from "@/components/providers/alert-provider";
import { usePermissions } from "@/hooks/usePermissions";

export default function RolesPage() {
  const { roles, fetchData, deleteRole, isLoading, pagination, filters, setFilters, updateRole, createRole } = useRolesStore();
  const { permissions, fetchData: fetchPermissions } = usePermissionsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingOriginalName, setEditingOriginalName] = useState<string | null>(null);
  const defaultValues = useMemo<RoleFormData>(() => ({ name: "", description: "", permissions: [] }), []);
  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues,
  });
  const { reset } = form;

  // Debounce search term to avoid excessive API calls
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(() => {
    fetchData(1, 10);
    fetchPermissions(1, 1000); // Fetch all permissions for the multi-select
  });

  useEffect(() => {
    initialFetch();
  }, [initialFetch]);

  // Effect to handle debounced search
  useEffect(() => {
    // If search term is empty (including after clearing), fetch roles without filters
    if (debouncedSearchTerm.trim() === '') {
      fetchData(1, pagination.limit);
      setFilters({});
    } else {
      // If search term exists, search with backend
      const newFilters = { search: debouncedSearchTerm.trim() };
      fetchData(1, pagination.limit, newFilters);
    }
  }, [debouncedSearchTerm, pagination.limit, fetchData, setFilters]);

  const { showAlert } = useAlertDialog();
  const { canCreate } = usePermissions();

  const handleDelete = useCallback(async (roleName: string) => {
    showAlert({
      title: "Delete Role",
      description: `Are you sure you want to delete role "${roleName}"? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "destructive",
              onConfirm: async () => {
          try {
            await deleteRole(roleName);
            toast.success("Role deleted successfully");
            fetchData(pagination.page, pagination.limit);
          } catch (error: any) {
            console.error("Error deleting role:", error);
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete role";
            toast.error(errorMessage);
          }
        },
    });
  }, [showAlert, deleteRole, fetchData, pagination.page, pagination.limit]);

  const onEdit = useCallback((role: any) => {
    setIsEdit(true);
    setEditingOriginalName(role.name);
    reset({ 
      name: role.name, 
      description: role.description ?? "", 
      permissions: (role.permissions ?? []).map((p: any) => p.name) 
    });
    setOpen(true);
  }, [reset]);

  const columns = createRoleColumns({ onDelete: handleDelete, onEdit });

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

  const handleAddRole = useCallback(() => {
    setIsEdit(false); 
    setEditingOriginalName(null); 
    reset(defaultValues); 
    setOpen(true); 
  }, [reset, defaultValues]);

  const handleFormSubmit = useCallback(async (data: RoleFormData) => {
    if (isEdit && editingOriginalName) {
      // For update, send permission names directly
      await updateRole(editingOriginalName, data);
    } else {
      await createRole(data);
    }
    setOpen(false);
    fetchData(pagination.page, pagination.limit);
  }, [isEdit, editingOriginalName, updateRole, createRole, fetchData, pagination.page, pagination.limit]);

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
            <p className="text-gray-600">Manage system roles and permissions</p>
          </div>
          {canCreate('role') && (
            <Button onClick={handleAddRole}>
              <Plus className="h-4 w-4 mr-2" />
              Add Role
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search roles..."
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
            <CardTitle>Roles ({pagination.total})</CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== '' 
                ? `Search results for "${debouncedSearchTerm}"` 
                : "List of all system roles"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading roles...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={roles} />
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
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{isEdit ? "Edit Role" : "Add Role"}</DialogTitle>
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
                      <FormLabel>Role Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter role name" {...field} />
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
                <FormField
                  control={form.control}
                  name="permissions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Permissions</FormLabel>
                      <FormControl>
                        <MultiSelect
                          options={permissions.map((permission) => ({
                            value: permission.name,
                            label: permission.name,
                            description: permission.description,
                          }))}
                          selected={field.value || []}
                          onChange={field.onChange}
                          placeholder="Select permissions..."
                          searchPlaceholder="Search permissions..."
                          emptyText="No permissions found."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={form.formState.isSubmitting}>Cancel</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? (isEdit ? 'Saving...' : 'Creating...') : (isEdit ? 'Save Changes' : 'Create Role')}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}



