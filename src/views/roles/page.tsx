import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRolesStore } from "@/stores/roles-store";
import { usePermissionsStore } from "@/stores/permissions-store";
import { Filter, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createRoleColumns } from "./columns";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { roleSchema, type RoleFormData } from "@/lib/validations";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MultiSelect } from "@/components/ui/multi-select";

export default function RolesPage() {
  const { roles, fetchRoles, deleteRole, isLoading, pagination, searchRoles, filters, setFilters, updateRole, createRole } = useRolesStore();
  const { permissions, fetchPermissions } = usePermissionsStore();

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

  useEffect(() => {
    fetchRoles(1, 10);
    fetchPermissions(1, 1000); // Fetch all permissions for the multi-select
  }, [fetchRoles, fetchPermissions]);

  const handleDelete = async (roleName: string) => {
    try {
      await deleteRole(roleName);
      toast.success("Role deleted successfully");
      fetchRoles(pagination.page, pagination.limit);
    } catch (error) {
      toast.error("Failed to delete role");
    }
  };

  const onEdit = (role: any) => {
    setIsEdit(true);
    setEditingOriginalName(role.name);
    reset({ 
      name: role.name, 
      description: role.description ?? "", 
      permissions: (role.permissions ?? []).map((p: any) => p.name) 
    });
    setOpen(true);
  };

  const columns = createRoleColumns({ onDelete: handleDelete, onEdit });

  const handleSearch = () => {
    if (searchTerm.trim() === "") {
      fetchRoles(1, pagination.limit);
      return;
    }
    const newFilters = { ...filters, search: searchTerm };
    searchRoles(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({});
    fetchRoles(1, pagination.limit);
  };

  const handlePageChange = (page: number) => {
    fetchRoles(page, pagination.limit);
  };

  const handlePageSizeChange = (pageSize: number) => {
    fetchRoles(1, pageSize);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Roles</h1>
            <p className="text-gray-600">Manage system roles and permissions</p>
          </div>
          <Button onClick={() => { 
            setIsEdit(false); 
            setEditingOriginalName(null); 
            reset(defaultValues); 
            setOpen(true); 
          }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Role
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search roles..."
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
            <CardTitle>Roles ({pagination.total})</CardTitle>
            <CardDescription>List of all system roles</CardDescription>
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
                onSubmit={form.handleSubmit(async (data) => {
                  if (isEdit && editingOriginalName) {
                    // For update, send permission names directly
                    await updateRole(editingOriginalName, data);
                  } else {
                    await createRole(data);
                  }
                  setOpen(false);
                  fetchRoles(pagination.page, pagination.limit);
                })}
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
    </MainLayout>
  );
}



