import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SingleSelectSearchable } from "@/components/ui/single-select-searchable";
import { MultiSelect } from "@/components/ui/multi-select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { createVirtualDesktopSchema, type CreateVirtualDesktopFormData } from "@/lib/validations";
import { openstackService } from "@/lib/services/openstackService";
import { provisionService } from "@/lib/services/provisionService";
import { projectService } from "@/lib/services/projectService";
import { appService } from "@/lib/services/appService";
import { Flavor } from "@/types/flavor";
import { Project } from "@/types/project";
import { User } from "@/types/user";
import { App } from "@/types/app";
import { toast } from "sonner";
import { Loader2, Plus, X } from "lucide-react";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";

interface CreateVirtualDesktopDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (jobId: string) => void;
}

export function CreateVirtualDesktopDialog({ 
  open, 
  onOpenChange, 
  onSuccess 
}: CreateVirtualDesktopDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [selectedFlavor, setSelectedFlavor] = useState<Flavor | null>(null);
  const [selectedApps, setSelectedApps] = useState<Array<{
    code: string;
    actionType: "INSTALL" | "CONFIG";
    winVersion: string;
    vars: Record<string, any>;
  }>>([]);
  const [editingAppIndex, setEditingAppIndex] = useState<number | null>(null);
  
  const { addJob } = useProvisionJobStatus();

  const form = useForm<CreateVirtualDesktopFormData>({
    resolver: zodResolver(createVirtualDesktopSchema) as any,
    defaultValues: {
      name: "",
      flavorId: "",
      projectId: "",
      userId: "",
      volumeSize: 30,
      hasGPU: "NO",
      typeVirtualDesktop: "win 22",
      type: "organization", // organization, personal, add-resource
      volType: "SSD",
      baseVolId: "0183dbab-1a64-4be7-a0c5-f8f8270c32a3",
      count: 1,
      cpu: "",
      gpu: "",
      ram: "",
      volumeType: "SSD",
      apps: [],
    },
  });

  // Load initial data
  useEffect(() => {
    if (open) {
      loadFlavors();
      loadProjects();
      loadApps();
    }
  }, [open]);

  // Load users when project is selected
  useEffect(() => {
    if (selectedProject) {
      loadProjectUsers(selectedProject);
    }
  }, [selectedProject]);

  const loadFlavors = async () => {
    try {
      const response = await openstackService.getFlavors();
      setFlavors(response.data.result.data || []);
    } catch (error) {
      console.error('Failed to load flavors:', error);
      toast.error('Failed to load flavors');
    }
  };

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects({ page: 1, limit: 50 });
      setProjects(response.data.result.data || []);
    } catch (error) {
      console.error('Failed to load projects:', error);
      toast.error('Failed to load projects');
    }
  };

  const loadProjectUsers = async (projectId: string) => {
    try {
      const project = projects.find(p => p.id === projectId);
      if (project) {
        setUsers(project.members || []);
      }
    } catch (error) {
      console.error('Failed to load project users:', error);
      toast.error('Failed to load project users');
    }
  };

  const loadApps = async () => {
    try {
      const response = await appService.getApps({
        page: 1,
        limit: 50,
        enabled: true
      });
      setApps(response.result?.data || []);
    } catch (error) {
      console.error('Failed to load apps:', error);
      toast.error('Failed to load apps');
    }
  };

  const handleFlavorChange = (flavorId: string) => {
    const flavor = flavors.find(f => f.flavorId === flavorId);
    setSelectedFlavor(flavor || null);
    form.setValue('flavorId', flavorId);

    // Auto-fill CPU and RAM
    if (flavor) {
      form.setValue('cpu', flavor.cpu);
      form.setValue('ram', `${Math.round(parseInt(flavor.ram) / 1024)}GB`);
    }
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    form.setValue('projectId', projectId);
    form.setValue('userId', ''); // Reset user selection
  };

  const handleAddApp = (appCode: string) => {
    const app = apps.find(a => a.code === appCode);
    if (!app) return;

    // Check if app already exists
    if (selectedApps.some(selectedApp => selectedApp.code === app.code)) {
      toast.error('Application already added');
      return;
    }

    const newApp = {
      code: app.code,
      actionType: "INSTALL" as const,
      winVersion: form.getValues("typeVirtualDesktop") === "win 22" ? "2022" : "2019",
      vars: {}
    };

    setSelectedApps(prev => [...prev, newApp]);
  };

  const handleRemoveApp = (index: number) => {
    setSelectedApps(prev => prev.filter((_, i) => i !== index));
    if (editingAppIndex === index) {
      setEditingAppIndex(null);
    }
  };

  const handleEditApp = (index: number) => {
    setEditingAppIndex(index);
  };

  const handleSaveAppVars = (index: number, vars: Record<string, any>) => {
    setSelectedApps(prev => prev.map((app, i) =>
      i === index ? { ...app, vars } : app
    ));
    setEditingAppIndex(null);
  };

  const handleAppVarChange = (index: number, key: string, value: string) => {
    setSelectedApps(prev => prev.map((app, i) =>
      i === index ? {
        ...app,
        vars: { ...app.vars, [key]: value }
      } : app
    ));
  };

  const onSubmit = async (data: CreateVirtualDesktopFormData) => {
    if (!selectedFlavor) {
      toast.error('Please select a flavor');
      return;
    }

    setIsSubmitting(true);
    try {
      const ramInGB = Math.round(parseInt(selectedFlavor.ram) / 1024);
      
      const requestData = {
        vol_type: data.volType || "SSD",
        base_vol_id: data.baseVolId || "0183dbab-1a64-4be7-a0c5-f8f8270c32a3",
        vol_size: data.volumeSize,
        flavor_id: data.flavorId,
        count: data.count || 1,
        name: data.name,
        cpu: selectedFlavor.cpu,
        gpu: data.hasGPU === "YES" ? "NVIDIA T4" : "",
        ram: `${ramInGB}GB`,
        volumeType: data.volumeType || "SSD",
        volumeSize: data.volumeSize.toString(),
        hasGPU: data.hasGPU,
        typeVirtualDesktop: data.typeVirtualDesktop,
        userId: data.userId,
        projectId: data.projectId,
        apps: selectedApps,
      };

      // Call API based on type
      const response = await provisionService.createVirtualDesktopByType(data.type, requestData);
      
      if (response.data.code === 1000 && response.data.result.jobId) {
        const jobId = response.data.result.jobId;

        // Add job to tracking and get initial status
        await addJob(jobId);

        toast.success('Virtual desktop creation started successfully');
        onSuccess?.(jobId);
        onOpenChange(false);
        form.reset();
        setSelectedApps([]);
        setEditingAppIndex(null);
      } else {
        toast.error('Failed to create virtual desktop');
      }
    } catch (error: any) {
      console.error('Failed to create virtual desktop:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create virtual desktop';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.reset();
    setSelectedApps([]);
    setEditingAppIndex(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Virtual Desktop</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="VDI-CHROME-PER-1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="count"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Count</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="1"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provision Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select provision type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="organization">Organization</SelectItem>
                        <SelectItem value="personal">Personal</SelectItem>
                        <SelectItem value="add-resource">Add Resource</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="typeVirtualDesktop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Virtual Desktop Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="win 22">Windows 2022</SelectItem>
                        <SelectItem value="win 19">Windows 2019</SelectItem>
                        <SelectItem value="ubuntu 20">Ubuntu 20</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project</FormLabel>
                    <FormControl>
                      <SingleSelectSearchable
                        options={projects.map((project) => ({
                          value: project.id,
                          label: project.name,
                          description: project.description,
                        }))}
                        value={field.value}
                        onChange={handleProjectChange}
                        placeholder="Select project..."
                        searchPlaceholder="Search projects..."
                        emptyText="No projects found."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User</FormLabel>
                    <FormControl>
                      <SingleSelectSearchable
                        options={users.map((user) => ({
                          value: user.id,
                          label: `${user.firstName} ${user.lastName}`,
                          description: `@${user.username}`,
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select user..."
                        searchPlaceholder="Search users..."
                        emptyText="No users found."
                        disabled={!selectedProject}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="flavorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Flavor (CPU & RAM)</FormLabel>
                  <FormControl>
                    <SingleSelectSearchable
                      options={flavors.map((flavor) => ({
                        value: flavor.flavorId,
                        label: flavor.name,
                        description: `${flavor.cpu} CPU, ${Math.round(parseInt(flavor.ram) / 1024)}GB RAM`,
                      }))}
                      value={field.value}
                      onChange={handleFlavorChange}
                      placeholder="Select flavor..."
                      searchPlaceholder="Search flavors..."
                      emptyText="No flavors found."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="volumeSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume Size (GB)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="10"
                        max="1000"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="volumeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select volume type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="SSD">SSD</SelectItem>
                        <SelectItem value="HDD">HDD</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hasGPU"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Has GPU</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select GPU option" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NO">No</SelectItem>
                        <SelectItem value="YES">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="baseVolId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base Volume ID</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="0183dbab-1a64-4be7-a0c5-f8f8270c32a3"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Apps Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Applications</h3>
                <SingleSelectSearchable
                  options={apps.map((app) => ({
                    value: app.code,
                    label: app.name,
                    description: app.name,
                  }))}
                  value=""
                  onChange={handleAddApp}
                  placeholder="Add application..."
                  searchPlaceholder="Search applications..."
                  emptyText="No applications found."
                  className="w-64"
                />
              </div>

              {selectedApps.length > 0 && (
                <div className="space-y-3">
                  {selectedApps.map((app, index) => {
                    const appData = apps.find(a => a.code === app.code);
                    const isEditing = editingAppIndex === index;

                    return (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">{app.code}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              ({app.actionType} - {app.winVersion})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => isEditing ? setEditingAppIndex(null) : handleEditApp(index)}
                            >
                              {isEditing ? 'Cancel' : 'Configure'}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveApp(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Variables Configuration */}
                        {isEditing && appData && appData.requiredVars && appData.requiredVars.length > 0 && (
                          <div className="space-y-3 pt-3 border-t">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {appData.requiredVars.map((varName) => (
                                <div key={varName} className="space-y-1">
                                  <label className="text-sm font-medium">
                                    {varName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                  </label>
                                  <Input
                                    placeholder={`Enter ${varName}`}
                                    value={app.vars[varName] || ''}
                                    onChange={(e) => handleAppVarChange(index, varName, e.target.value)}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Show current variables if any */}
                        {!isEditing && Object.keys(app.vars).length > 0 && (
                          <div className="pt-2 border-t">
                            <div className="text-xs text-muted-foreground">
                              Variables: {Object.entries(app.vars).map(([key, value]) => `${key}=${value}`).join(', ')}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Virtual Desktop
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
