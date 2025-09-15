
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProjectSchema, type CreateProjectFormData } from "@/lib/validations";
import { useProjectsStore } from "@/stores/projects-store";
import { useUsersStore } from "@/stores/users-store";
import { userService } from "@/lib/services/userService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { SingleSelectSearchable } from "@/components/ui/single-select-searchable";
import { provisionService } from "@/lib/services/provisionService";
import { toast } from "sonner";
import type { Project } from "@/types/project";
import { Eye, EyeOff } from "lucide-react";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";

export default function AddProjectPage() {
  const { createProject, isLoading } = useProjectsStore();
  const { users, fetchData } = useUsersStore();
  const navigate = useNavigate();

  // State for searchable users
  const [searchableUsers, setSearchableUsers] = useState<Array<{
    value: string;
    label: string;
    description: string;
  }>>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Post-create Domain Controller dialog state
  const [dcDialogOpen, setDcDialogOpen] = useState(false);
  const [createdProject, setCreatedProject] = useState<Project | null>(null);
  const { addJob, checkJobStatus } = useProvisionJobStatus();

  // Convert users to options for SingleSelectSearchable
  const userOptions = users.map((user) => ({
    value: user.id,
    label: `${user.firstName} ${user.lastName}`,
    description: `@${user.username}`,
  }));

  // Handle search for users
  const handleUserSearch = async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      setSearchableUsers([]);
      return;
    }

    setIsSearching(true);
    try {
      // Call API with search parameter using userService
      const response = await userService.searchUsers(searchTerm, 20);
      if (response.data.code === 1000 && response.data.result?.data) {
        const searchResults = response.data.result.data.map((user) => ({
          value: user.id,
          label: `${user.firstName} ${user.lastName}`,
          description: `@${user.username}`,
        }));
        setSearchableUsers(searchResults);
      }
    } catch (error:any) {
      console.error('Error searching users:', error);
      setSearchableUsers([]);
    } finally {
      setIsSearching(false);
    }
  };

  const form = useForm<CreateProjectFormData>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", description: "", ownerId: "" },
  });

  // Form for Domain Controller creation
  const dcForm = useForm<{ name: string; domain_name: string; dsrm_password: string }>({
    defaultValues: { name: "", domain_name: "", dsrm_password: "" },
    mode: "onSubmit",
  });

  const defaultDcName = useMemo(() => {
    if (!createdProject?.name) return "Domain_Controller";
    const underscored = createdProject.name.replace(/\s+/g, "_");
    return `${underscored}_Domain_Controller`;
  }, [createdProject?.name]);

  useEffect(() => {
    if (dcDialogOpen) {
      // Prefill default name when dialog opens
      dcForm.reset({
        name: defaultDcName,
        domain_name: "",
        dsrm_password: "",
      });
    }
  }, [dcDialogOpen, defaultDcName]);

  useEffect(() => {
    fetchData(1, 100);
  }, [fetchData]);

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Project</h1>
          <p className="text-gray-600">Set up a new project</p>
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>Provide basic information</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(async (data) => {
                  const project = await createProject(data);
                  setCreatedProject(project as unknown as Project);
                  setDcDialogOpen(true);
                })}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter project name" {...field} />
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
                        <Textarea rows={4} placeholder="Enter description" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ownerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Owner *</FormLabel>
                      <FormControl>
                        <SingleSelectSearchable
                          options={searchableUsers.length > 0 ? searchableUsers : userOptions}
                          value={field.value}
                          onChange={field.onChange}
                          onSearch={handleUserSearch}
                          isLoading={isSearching}
                          searchDelay={300}
                          minSearchLength={2}
                          placeholder="Select owner"
                          searchPlaceholder="Search users..."
                          emptyText="No users found"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={form.formState.isSubmitting || isLoading}>Cancel</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting || isLoading}>
                    {form.formState.isSubmitting || isLoading ? "Creating..." : "Create Project"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* Domain Controller creation dialog */}
      <Dialog open={dcDialogOpen} onOpenChange={(open) => {
        setDcDialogOpen(open);
        if (!open) {
          setCreatedProject(null);
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Domain Controller</DialogTitle>
          </DialogHeader>
          <Form {...dcForm}>
            <form
              className="space-y-4"
              onSubmit={dcForm.handleSubmit(async (values) => {
                if (!createdProject) return;
                if (!values.name || !values.domain_name || !values.dsrm_password) {
                  toast.error("Please fill all required fields");
                  return;
                }
                try {
                  const payload = {
                    vol_type: "SSD",
                    base_vol_id: "0183dbab-1a64-4be7-a0c5-f8f8270c32a3",
                    vol_size: 30,
                    flavor_id: "060cc3d3-b031-4eb5-af47-4288ea5213b0",
                    count: 1,
                    usernameOfVdi: "Administrator",

                    name: values.name,
                    cpu: "8",
                    gpu: "",
                    ram: "8GB",
                    volumeType: "SSD",
                    volumeSize: "30",
                    hasGPU: "NO" as const,
                    typeVirtualDesktop: "win 22",
                    userId: createdProject.owner.id,
                    projectId: createdProject.id,
                    apps: [
                      {
                        code: "domain_controller",
                        actionType: "CONFIG" as const,
                        winVersion: "2022",
                        vars: {
                          domain_name: values.domain_name,
                          dsrm_password: values.dsrm_password,
                        },
                      },
                    ],
                  };

                  const response = await provisionService.createVirtualDesktopByType("organization", payload as any);
                  if (response.data.code === 1000) {
                    const jobId = response.data.result?.jobId;
                    if (jobId) {
                      await addJob(jobId);
                      await checkJobStatus(jobId);
                    }
                    toast.success("Provisioning started for Domain Controller");
                    setDcDialogOpen(false);
                    navigate("/vdesktops");
                  } else {
                    toast.error("Failed to start provisioning");
                  }
                } catch (error: any) {
                  toast.error(error?.response?.data?.message || error?.message || "Request failed");
                }
              })}
            >
              <FormField
                control={dcForm.control}
                name="name"
                rules={{ required: "Name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. ProjectX_Domain_Controller"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value.replace(/\s+/g, "_"))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={dcForm.control}
                name="domain_name"
                rules={{ required: "Domain name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Domain name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. example.local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={dcForm.control}
                name="dsrm_password"
                rules={{ required: "DSRM password is required" }}
                render={({ field }) => {
                  const [showPassword, setShowPassword] = useState(false);
                  return (
                    <FormItem>
                      <FormLabel>DSRM password *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter secure password"
                            {...field}
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                            onClick={() => setShowPassword((v) => !v)}
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setDcDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Create VM</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}


