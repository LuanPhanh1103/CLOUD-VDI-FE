import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useDebounce } from "@/hooks/useDebounce";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { appSchema, type AppFormData } from "@/lib/validations/app";
import { zodResolver } from "@hookform/resolvers/zod";
import { Filter, Plus, Search, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAppsStore } from "../../stores/apps-store";
import { App } from "../../types";
import { createAppColumns } from "./columns";
import { useAlertDialog } from '@/components/providers/alert-provider';
import { usePermissions } from "@/hooks/usePermissions";

export default function AppsPage() {
  const { 
    apps, 
    fetchApps, 
    deleteApp, 
    isLoading, 
    pagination, 
    filters, 
    setFilters, 
    updateApp, 
    createApp,
    toggleAppStatus,
    clearError,
    setPagination,
  } = useAppsStore();

  const { showAlert } = useAlertDialog();
  const { canCreate } = usePermissions();

  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editingApp, setEditingApp] = useState<App | null>(null);
  const defaultValues = useMemo<AppFormData>(
    () => ({
      code: "",
      name: "",
      actionType: "CONFIG",
      winVersion: [],
      linuxVersion: [],
      requiredVars: [],
      enabled: true,
      runType: "ROLE",
      roleName: "",
      playbookPath: null,
    }),
    []
  );

  const form = useForm({
    resolver: zodResolver(appSchema),
    defaultValues,
  });

  const { reset } = form;

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm.trim() === "") {
      fetchApps({ page: 1, limit: pagination.limit });
      setFilters({});
    } else {
      const newFilters = { search: debouncedSearchTerm.trim() };
      fetchApps({ page: 1, limit: pagination.limit, ...newFilters });
    }
  }, [debouncedSearchTerm, fetchApps]);

  const handleDelete = useCallback(
    async (id: string) => {
      showAlert({
        title: "Delete Application",
        description: "Are you sure you want to delete this application? This action cannot be undone.",
        confirmText: "Delete",
        cancelText: "Cancel",
        variant: "destructive",
        onConfirm: async () => {
          try {
            await deleteApp(id);
            toast.success("App deleted successfully");
            // Refresh the list after successful deletion
            fetchApps({ page: pagination.page, limit: pagination.limit });
          } catch (error: any) {
            console.error("Error deleting app:", error);
            const errorMessage = error?.response?.data?.message || error?.message || "Failed to delete app";
            toast.error(errorMessage);
          }
        },
      });
    },
    [showAlert, deleteApp, fetchApps, pagination.page, pagination.limit]
  );

  const handleToggleStatus = useCallback(
    async (id: string, enabled: boolean) => {
      try {
        await toggleAppStatus(id, enabled);
        toast.success(`App ${enabled ? "enabled" : "disabled"} successfully`);
        fetchApps({ page: pagination.page, limit: pagination.limit });
      } catch (error: any) {
        console.error("Error toggling app status:", error);
        const errorMessage = error?.response?.data?.message || error?.message || "Failed to toggle app status";
        toast.error(errorMessage);
      }
    },
    [toggleAppStatus, fetchApps, pagination.page, pagination.limit]
  );

  const onEdit = useCallback(
    (app: App) => {
      setIsEdit(true);
      setEditingApp(app);
      reset({
        code: app.code,
        name: app.name,
        actionType: app.actionType,
        winVersion: app.winVersion || [],
        linuxVersion: app.linuxVersion || [],
        requiredVars: app.requiredVars || [],
        enabled: app.enabled,
        runType: app.runType,
        roleName: app.roleName,
        playbookPath: app.playbookPath,
      });
      setOpen(true);
    },
    [reset]
  );

  const handleEditApp = useCallback((app: App) => {
    setIsEdit(true);
    setEditingApp(app);
    reset({
      code: app.code,
      name: app.name,
      actionType: app.actionType,
      winVersion: app.winVersion || [],
      linuxVersion: app.linuxVersion || [],
      requiredVars: app.requiredVars || [],
      enabled: app.enabled,
      runType: app.runType,
      roleName: app.roleName,
      playbookPath: app.playbookPath,
    });
    setOpen(true);
  }, [reset]);

  const columns = createAppColumns({
    onDelete: handleDelete,
    onEdit: handleEditApp,
  });

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value);
      
      if (value.trim() === "") {
        setFilters({});
        fetchApps({ page: 1, limit: pagination.limit });
      }
    },
    [setFilters, fetchApps, pagination.limit]
  );

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setFilters({});
    fetchApps({ page: 1, limit: pagination.limit });
  }, [setFilters, fetchApps, pagination.limit]);

  const handlePageChange = useCallback(
    (page: number) => {
      if (debouncedSearchTerm.trim() !== "") {
        const currentFilters = { search: debouncedSearchTerm.trim() };
        fetchApps({ page, limit: pagination.limit, ...currentFilters });
      } else {
        fetchApps({ page, limit: pagination.limit });
      }
    },
    [debouncedSearchTerm, pagination.limit, fetchApps]
  );

  const handlePageSizeChange = useCallback(
    (pageSize: number) => {
      setPagination({ limit: pageSize, page: 1 });

      if (debouncedSearchTerm.trim() !== "") {
        const currentFilters = { search: debouncedSearchTerm.trim() };
        fetchApps({ page: 1, limit: pageSize, ...currentFilters });
      } else {
        fetchApps({ page: 1, limit: pageSize });
      }
    },
    [debouncedSearchTerm, fetchApps, setPagination]
  );

  const handleAddApp = useCallback(() => {
    setIsEdit(false);
    setEditingApp(null);
    reset(defaultValues);
    setOpen(true);
  }, [reset, defaultValues]);

  const handleFormSubmit = useCallback(
    async (data: AppFormData) => {
      try {
        // Format data to ensure roleName and playbookPath are properly set
        const formattedData = {
          ...data,
          roleName: data.runType === 'ROLE' ? data.roleName : null,
          playbookPath: data.runType === 'PLAYBOOK' ? data.playbookPath : null,
        };

        if (isEdit && editingApp) {
          await updateApp(editingApp.id, formattedData);
          toast.success("App updated successfully");
          // No need to fetchApps here since store already updates local state
        } else {
          await createApp(formattedData);
          toast.success("App created successfully");
        }
        setOpen(false);
      } catch (error: any) {
        console.error("Error saving app:", error);
        const errorMessage = error?.response?.data?.message || error?.message || (isEdit ? "Failed to update app" : "Failed to create app");
        toast.error(errorMessage);
      }
    },
    [
      isEdit,
      editingApp,
      updateApp,
      createApp,
      fetchApps,
      pagination.page,
      pagination.limit,
    ]
  );

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Apps</h1>
            <p className="text-gray-600">Manage system applications</p>
          </div>
          {canCreate('app') && (
            <Button onClick={handleAddApp}>
              <Plus className="h-4 w-4 mr-2" />
              Add App
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Search and filter applications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search applications..."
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

        <Card>
          <CardHeader>
            <CardTitle>
              Applications ({pagination.totalElements || 0})
            </CardTitle>
            <CardDescription>
              {debouncedSearchTerm.trim() !== ""
                ? `Search results for "${debouncedSearchTerm}"` 
                : "List of all applications"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Loading applications...</p>
              </div>
            ) : (
              <>
                <DataTable columns={columns} data={apps} />
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.totalElements}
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
              <DialogTitle>
                {isEdit ? "Edit Application" : "Add Application"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleFormSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>App Code *</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Enter application code (e.g., change_password)"
                          {...field}
                          disabled={isEdit}
                          className={isEdit ? "bg-gray-100" : ""}
                        />
                      </FormControl>
                      <FormMessage />
                      {!isEdit && (
                        <p className="text-xs text-gray-500 mt-1">
                          Unique identifier for the application (lowercase letters, numbers, underscores only)
                        </p>
                      )}
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter application name"
                            {...field}
                          />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="actionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Action Type *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                        <FormControl>
                            <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select action type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="CONFIG">CONFIG</SelectItem>
                          <SelectItem value="INSTALL">INSTALL</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                </div>

                <FormField
                  control={form.control}
                  name="winVersion"
                  render={({ field }) => {
                    const [inputValue, setInputValue] = useState("");

                    const addVersion = () => {
                      if (inputValue.trim()) {
                        const newVersions = [
                          ...(field.value || []),
                          inputValue.trim(),
                        ];
                        field.onChange(newVersions);
                        setInputValue("");
                      }
                    };

                    const removeVersion = (index: number) => {
                      const newVersions =
                        field.value?.filter((_, i) => i !== index) || [];
                      field.onChange(newVersions);
                    };

                    return (
                      <FormItem>
                        <FormLabel>Windows Versions</FormLabel>
                        <FormControl>
                          <>
                            <div className="flex gap-2">
                              <Input
                                placeholder="Enter Windows version (e.g., 10, 11, 2019)"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    addVersion();
                                  }
                                }}
                              />
                              <Button
                                type="button"
                                size="sm"
                                onClick={addVersion}
                                disabled={!inputValue.trim()}
                                className="px-3"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {field.value?.map((version, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                >
                                  {version}
                                  <button
                                    type="button"
                                    onClick={() => removeVersion(index)}
                                    className="ml-1 hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="linuxVersion"
                  render={({ field }) => {
                    const [inputValue, setInputValue] = useState("");

                    const addVersion = () => {
                      if (inputValue.trim()) {
                        const newVersions = [
                          ...(field.value || []),
                          inputValue.trim(),
                        ];
                        field.onChange(newVersions);
                        setInputValue("");
                      }
                    };

                    const removeVersion = (index: number) => {
                      const newVersions =
                        field.value?.filter((_, i) => i !== index) || [];
                      field.onChange(newVersions);
                    };

                    return (
                      <FormItem>
                        <FormLabel>Linux Versions</FormLabel>
                        <FormControl>
                          <>
                            <div className="flex gap-2">
                              <Input
                                placeholder="Enter Linux version (e.g., Ubuntu 20.04, CentOS 7)"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    addVersion();
                                  }
                                }}
                              />
                              <Button
                                type="button"
                                size="sm"
                                onClick={addVersion}
                                disabled={!inputValue.trim()}
                                className="px-3"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {field.value?.map((version, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                                >
                                  {version}
                                  <button
                                    type="button"
                                    onClick={() => removeVersion(index)}
                                    className="ml-1 hover:bg-green-200 rounded-full w-4 h-4 flex items-center justify-center"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          </>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="runType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Run Type *</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          // Clear the other field when switching
                          if (value === 'ROLE') {
                            form.setValue('playbookPath', null);
                            form.setValue('roleName', '');
                          } else {
                            form.setValue('roleName', null);
                            form.setValue('playbookPath', '');
                          }
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select run type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ROLE">ROLE</SelectItem>
                          <SelectItem value="PLAYBOOK">PLAYBOOK</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch('runType') === 'ROLE' && (
                  <FormField
                    control={form.control}
                    name="roleName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter role name"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {form.watch('runType') === 'PLAYBOOK' && (
                  <FormField
                    control={form.control}
                    name="playbookPath"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Playbook Path *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter playbook path"
                            {...field}
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="requiredVars"
                  render={({ field }) => {
                    const [inputValue, setInputValue] = useState("");

                    const addVariablesFromText = (text: string) => {
                      const candidates = text
                        .split(",")
                        .map((v) => v.trim())
                        .filter((v) => v.length > 0);
                      if (candidates.length === 0) return;
                      const current = field.value || [];
                      const next = [...current];
                      candidates.forEach((c) => {
                        if (!next.includes(c)) next.push(c);
                      });
                      field.onChange(next);
                    };

                    const handleAdd = () => {
                      addVariablesFromText(inputValue);
                      setInputValue("");
                    };

                    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
                      if (e.key === "Enter" || e.key === ",") {
                        e.preventDefault();
                        handleAdd();
                      } else if (e.key === "Backspace" && inputValue === "" && (field.value?.length || 0) > 0) {
                        // quick remove last chip when input empty
                        const next = (field.value || []).slice(0, -1);
                        field.onChange(next);
                      }
                    };

                    const removeAt = (index: number) => {
                      const next = (field.value || []).filter((_, i) => i !== index);
                      field.onChange(next);
                    };

                    return (
                      <FormItem>
                        <FormLabel>Required Variables</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <div className="flex gap-2">
                              <Input
                                placeholder="Add variable name (e.g., account_name)"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                              />
                              <Button type="button" size="sm" onClick={handleAdd} disabled={!inputValue.trim()} className="px-3">
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <p className="text-xs text-gray-500">
                              Press Enter or comma to add. Click chip to remove.
                            </p>
                            {field.value && field.value.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {field.value.map((variable, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    {variable}
                                    <button
                                      type="button"
                                      onClick={() => removeAt(index)}
                                      className="ml-1 hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={form.control}
                  name="enabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg">
                      <FormLabel>Enable Application</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <DialogFooter className="pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    disabled={form.formState.isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting
                      ? isEdit
                        ? "Saving..."
                        : "Creating..."
                      : isEdit
                      ? "Save Changes"
                      : "Create Application"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
