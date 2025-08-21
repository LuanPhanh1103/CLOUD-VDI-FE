import { DataTable } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePermissionsStore } from "@/stores/permissions-store";
import { Filter, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createPermissionColumns } from "./columns";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { permissionSchema, type PermissionFormData } from "@/lib/validations";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

export default function PermissionsPage() {
  const { permissions, fetchPermissions, deletePermission, isLoading, pagination, searchPermissions, filters, setFilters, updatePermission, createPermission } = usePermissionsStore();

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

  useEffect(() => {
    fetchPermissions(1, 10);
  }, [fetchPermissions]);

  const handleDelete = async (name: string) => {
    try {
      await deletePermission(name);
      toast.success("Permission deleted successfully");
      fetchPermissions(pagination.page, pagination.limit);
    } catch (error) {
      toast.error("Failed to delete permission");
    }
  };

  const onEdit = (permission: any) => {
    setIsEdit(true);
    setEditingOriginalName(permission.name);
    reset({ name: permission.name, description: permission.description ?? "" });
    setOpen(true);
  };

  const columns = createPermissionColumns({ onDelete: handleDelete, onEdit });

  const handleSearch = () => {
    if (searchTerm.trim() === "") {
      fetchPermissions(1, pagination.limit);
      return;
    }
    const newFilters = { ...filters, search: searchTerm };
    searchPermissions(newFilters);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({});
    fetchPermissions(1, pagination.limit);
  };

  const handlePageChange = (page: number) => {
    fetchPermissions(page, pagination.limit);
  };

  const handlePageSizeChange = (pageSize: number) => {
    fetchPermissions(1, pageSize);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Permissions</h1>
            <p className="text-gray-600">Manage system permissions</p>
          </div>
          <Button onClick={() => { setIsEdit(false); setEditingOriginalName(null); reset(defaultValues); setOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Permission
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search permissions..."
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
            <CardTitle>Permissions ({pagination.total})</CardTitle>
            <CardDescription>List of all permissions</CardDescription>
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
                onSubmit={form.handleSubmit(async (data) => {
                if (isEdit && editingOriginalName) {
                  await updatePermission(editingOriginalName, data);
                } else {
                  await createPermission(data);
                }
                setOpen(false);
                fetchPermissions(pagination.page, pagination.limit);
                })}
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
    </MainLayout>
  );
}



