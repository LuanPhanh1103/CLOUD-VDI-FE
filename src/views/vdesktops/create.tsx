import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { SingleSelectSearchable } from "@/components/ui/single-select-searchable";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";
import { appService } from "@/lib/services/appService";
import { openstackService } from "@/lib/services/openstackService";
import { projectService } from "@/lib/services/projectService";
import { provisionService } from "@/lib/services/provisionService";
import {
  createVirtualDesktopSchema,
  type CreateVirtualDesktopFormData,
} from "@/lib/validations";
import { App } from "@/types/app";
import { Flavor } from "@/types/flavor";
import { Project } from "@/types/project";
import { User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { usePermissions } from "@/hooks/usePermissions";

export default function CreateVirtualDesktopPage() {
  const navigate = useNavigate();
  const { isAdmin } = usePermissions();
  const isAdminUser = isAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [volumes, setVolumes] = useState<Array<{ id: string; name: string }>>(
    []
  );
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [selectedFlavor, setSelectedFlavor] = useState<Flavor | null>(null);
  const [selectedApps, setSelectedApps] = useState<
    Array<{
      code: string;
      actionType: "INSTALL" | "CONFIG";
      winVersion: string;
      vars: Record<string, any>;
    }>
  >([]);
  const [editingAppIndex, setEditingAppIndex] = useState<number | null>(null);
  const [isBaseVolumeSelected, setIsBaseVolumeSelected] = useState<boolean>(false);

  const { addJob, checkJobStatus } = useProvisionJobStatus();

  const form = useForm<CreateVirtualDesktopFormData>({
    resolver: zodResolver(createVirtualDesktopSchema) as any,
    defaultValues: {
      name: "",
      usernameOfVdi: "",
      domainAccountUsername: "",
      flavorId: "",
      projectId: "",
      userId: "",
      volumeSize: 30,
      hasGPU: "NO",
      typeVirtualDesktop: "win 22",
      type: isAdminUser ? "organization" : "add-resource",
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

  const formType = form.watch("type");

  useEffect(() => {
    loadFlavors();
    loadProjects();
    loadApps();
    loadVolumes();
  }, []);

  // Auto-fill form when volumes are loaded and default base volume is set
  useEffect(() => {
    if (volumes.length > 0 && form.getValues("baseVolId")) {
      const defaultBaseVolId = form.getValues("baseVolId");
      if (defaultBaseVolId && defaultBaseVolId !== "") {
        handleBaseVolumeChange(defaultBaseVolId);
      }
    }
  }, [volumes]);

  // Enforce provision type for non-admin users
  useEffect(() => {
    if (!isAdminUser) {
      form.setValue("type", "add-resource");
    }
  }, [isAdminUser]);

  // Clear domainAccountUsername when type is not add-resource
  useEffect(() => {
    if (formType !== "add-resource") {
      form.setValue("domainAccountUsername", "");
    }
  }, [formType, form]);

  useEffect(() => {
    if (selectedProject) {
      loadProjectUsers(selectedProject);
    } else {
      setUsers([]);
    }
  }, [selectedProject, projects]);

  const loadFlavors = async () => {
    try {
      const response = await openstackService.getFlavors();
      setFlavors(response.data.result.data || []);
    } catch (error) {
      console.error("Failed to load flavors:", error);
      toast.error("Failed to load flavors");
    }
  };

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects({ page: 1, limit: 50 });
      setProjects(response.data.result.data || []);
    } catch (error) {
      console.error("Failed to load projects:", error);
      toast.error("Failed to load projects");
    }
  };

  const loadProjectUsers = async (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      setUsers(project.members || []);
    }
  };

  const loadApps = async () => {
    try {
      const response = await appService.getApps({
        page: 1,
        limit: 50,
        enabled: true,
      });
      setApps(response.result?.data || []);
    } catch (error) {
      console.error("Failed to load apps:", error);
      toast.error("Failed to load apps");
    }
  };

  const loadVolumes = async () => {
    try {
      const response = await openstackService.getVolumes({
        page: 1,
        size: 100,
      });
      const list = response.data.result?.data || [];
      setVolumes(list);
    } catch (error) {
      console.error("Failed to load volumes:", error);
      toast.error("Failed to load volumes");
    }
  };

  const parseVolumeName = (name: string) => {
    console.log("Parsing volume name:", name); // Debug log
    
    const parts = name.split("_");
    console.log("Volume name parts:", parts); // Debug log
    
    if (parts.length < 6 || parts[0] !== "bu" || parts[1] !== "cloud") {
      console.log("Volume name doesn't match expected format"); // Debug log
      return null;
    }
    
    const volumeType = parts[2];
    const vdiUsername = parts[3];
    const virtualDesktopTypeRaw = parts.slice(5).join("_");

    let typeVirtualDesktop = "win 22"; // Default value
    const lower = virtualDesktopTypeRaw.toLowerCase();
    
    console.log("Raw virtual desktop type:", virtualDesktopTypeRaw); // Debug log
    
    if (lower.includes("win")) {
      if (lower.includes("22")) typeVirtualDesktop = "win 22";
      else if (lower.includes("19")) typeVirtualDesktop = "win 19";
      else if (lower.includes("11")) typeVirtualDesktop = "win 11";
      else typeVirtualDesktop = "win 22";
    } else if (lower.includes("ubuntu")) {
      if (lower.includes("20")) typeVirtualDesktop = "ubuntu 20";
      else typeVirtualDesktop = "ubuntu 20";
    }
    
    const result = { volumeType, vdiUsername, typeVirtualDesktop };
    console.log("Parsed result:", result); // Debug log
    return result;
  };

  const handleBaseVolumeChange = (volumeId: string) => {
    form.setValue("baseVolId", volumeId);
    setIsBaseVolumeSelected(volumeId !== "");
    
    if (volumeId === "") {
      form.setValue("volType", "SSD");
      form.setValue("volumeType", "SSD");
      form.setValue("usernameOfVdi", "");
      form.setValue("typeVirtualDesktop", "win 22");
      return;
    }
    
    const vol = volumes.find((v) => v.id === volumeId);
    if (vol) {
      const parsed = parseVolumeName(vol.name);
      
      if (parsed) {
        // Set volume type fields
        form.setValue("volType", parsed.volumeType);
        form.setValue("volumeType", parsed.volumeType);
        form.setValue("usernameOfVdi", parsed.vdiUsername);
        form.setValue("typeVirtualDesktop", parsed.typeVirtualDesktop as any);
        
        console.log("Auto-filled values:", {
          volType: parsed.volumeType,
          volumeType: parsed.volumeType,
          usernameOfVdi: parsed.vdiUsername,
          typeVirtualDesktop: parsed.typeVirtualDesktop
        }); // Debug log
      } else {
        // If parsing fails, set default values
        form.setValue("volType", "SSD");
        form.setValue("volumeType", "SSD");
        form.setValue("usernameOfVdi", "");
        form.setValue("typeVirtualDesktop", "win 22");
      }
    }
  };

  const handleFlavorChange = (flavorId: string) => {
    const flavor = flavors.find((f) => f.flavorId === flavorId);
    setSelectedFlavor(flavor || null);
    form.setValue("flavorId", flavorId);
    if (flavor) {
      form.setValue("cpu", flavor.cpu);
      form.setValue("ram", `${Math.round(parseInt(flavor.ram) / 1024)}GB`);
    }
  };

  const handleProjectChange = (projectId: string) => {
    setSelectedProject(projectId);
    form.setValue("projectId", projectId);
    form.setValue("userId", "");
  };

  const handleAddApp = (appCode: string) => {
    const app = apps.find((a) => a.code === appCode);
    if (!app) return;
    if (selectedApps.some((selectedApp) => selectedApp.code === app.code)) {
      toast.error("Application already added");
      return;
    }
    const vdType = form.getValues("typeVirtualDesktop") || "win 22";
    const availableVersions = vdType.includes("win")
      ? app.winVersion
      : app.linuxVersion;
    const defaultVersion =
      availableVersions && availableVersions.length > 0
        ? availableVersions[0]
        : "";
    const newApp = {
      code: app.code,
      actionType: "INSTALL" as const,
      winVersion: defaultVersion,
      vars: {},
    };
    setSelectedApps((prev) => [...prev, newApp]);
  };

  const handleRemoveApp = (index: number) => {
    setSelectedApps((prev) => prev.filter((_, i) => i !== index));
    if (editingAppIndex === index) setEditingAppIndex(null);
  };

  const handleEditApp = (index: number) => setEditingAppIndex(index);

  const handleAppVarChange = (index: number, key: string, value: string) => {
    setSelectedApps((prev) =>
      prev.map((app, i) =>
        i === index ? { ...app, vars: { ...app.vars, [key]: value } } : app
      )
    );
  };

  const onSubmit = async (data: CreateVirtualDesktopFormData) => {
    if (!selectedFlavor) {
      toast.error("Please select a flavor");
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
        usernameOfVdi: data.usernameOfVdi,
        domainAccountUsername: data.domainAccountUsername,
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
      const response = await provisionService.createVirtualDesktopByType(
        data.type,
        requestData
      );
      if (response.data.code === 1000 && response.data.result.jobId) {
        const jobId = response.data.result.jobId;
        await addJob(jobId);
        await checkJobStatus(jobId);
        toast.success("Virtual desktop creation started");
        navigate("/vdesktops");
      } else {
        toast.error("Failed to create virtual desktop");
      }
    } catch (error: any) {
      console.error("Failed to create virtual desktop:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create virtual desktop";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={() => navigate("/vdesktops")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Virtual Desktops
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Create Virtual Desktop
          </h1>
          <p className="text-gray-600">
            Provision a new virtual desktop instance
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Flavor & Storage</CardTitle>
              <CardDescription>Choose resources and base image</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="baseVolId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Base Volume</FormLabel>
                    <FormControl>
                      <SingleSelectSearchable
                        options={volumes.map((v) => ({
                          value: v.id,
                          label: v.name,
                        }))}
                        value={field.value}
                        onChange={handleBaseVolumeChange}
                        placeholder="Select base volume..."
                        searchPlaceholder="Search volumes..."
                        emptyText="No volumes found."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                          description: `${flavor.cpu} CPU, ${Math.round(
                            parseInt(flavor.ram) / 1024
                          )}GB RAM`,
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
                          min="30"
                          max="1000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value) || 30)
                          }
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
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={isBaseVolumeSelected}
                      >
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
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Name, count and provisioning type
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                  name="usernameOfVdi"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>VDI Username admin</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="vdi_user" 
                          {...field} 
                          disabled={isBaseVolumeSelected}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {formType === "add-resource" && (
                  <FormField
                    control={form.control}
                    name="domainAccountUsername"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Domain Account Username</FormLabel>
                        <FormControl>
                          <Input placeholder="domain_user" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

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
                          max="3"
                          placeholder="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value) || 1)
                          }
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
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select provision type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {isAdminUser ? (
                            <>
                              <SelectItem value="organization">
                                Organization
                              </SelectItem>
                              <SelectItem value="personal">Personal</SelectItem>
                              <SelectItem value="add-resource">
                                Add Resource
                              </SelectItem>
                            </>
                          ) : (
                            <SelectItem value="add-resource">Add Resource</SelectItem>
                          )}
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
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isBaseVolumeSelected}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="win 22">Windows 2022</SelectItem>
                          <SelectItem value="win 11">Windows 11</SelectItem>
                          <SelectItem value="win 19">Windows 2019</SelectItem>
                          <SelectItem value="ubuntu 20">Ubuntu 20</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ownership</CardTitle>
              <CardDescription>Choose project and user</CardDescription>
            </CardHeader>
            <CardContent>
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
                            description: `${
                              project.description
                                ? project.description + " • "
                                : ""
                            }Owner: ${
                              project.owner
                                ? `${project.owner.firstName} ${project.owner.lastName} (@${project.owner.username})`
                                : "N/A"
                            }`,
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
                          options={users.map((user) => {
                            const currentProject = projects.find(
                              (p) => p.id === selectedProject
                            );
                            const isOwner =
                              currentProject?.owner?.id === user.id;
                            return {
                              value: user.id,
                              label: `${user.firstName} ${user.lastName}${
                                isOwner ? " (Owner)" : ""
                              }`,
                              description: `@${user.username}`,
                            };
                          })}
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Applications</CardTitle>
              <CardDescription>Add and configure applications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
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
                    const appData = apps.find((a) => a.code === app.code);
                    const isEditing = editingAppIndex === index;
                    const vdType =
                      form.getValues("typeVirtualDesktop") || "win 22";
                    const availableVersions = appData
                      ? vdType.includes("win")
                        ? appData.winVersion
                        : appData.linuxVersion
                      : [];

                    return (
                      <div
                        key={index}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">{app.code}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              ({app.actionType}
                              {app.winVersion ? ` - ${app.winVersion}` : ""})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                isEditing
                                  ? setEditingAppIndex(null)
                                  : setEditingAppIndex(index)
                              }
                            >
                              {isEditing ? "Cancel" : "Configure"}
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

                        {availableVersions && availableVersions.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-sm font-medium">
                                Version
                              </label>
                              <Select
                                onValueChange={(val) => {
                                  setSelectedApps((prev) =>
                                    prev.map((a, i) =>
                                      i === index
                                        ? { ...a, winVersion: val }
                                        : a
                                    )
                                  );
                                }}
                                defaultValue={
                                  app.winVersion || availableVersions[0]
                                }
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select version" />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableVersions.map((v) => (
                                    <SelectItem key={v} value={v}>
                                      {v}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}

                        {/* Variables Configuration */}
                        {isEditing &&
                          appData &&
                          appData.requiredVars &&
                          appData.requiredVars.length > 0 && (
                            <div className="space-y-3 pt-3 border-t">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {appData.requiredVars.map((varName) => (
                                  <div key={varName} className="space-y-1">
                                    <label className="text-sm font-medium">
                                      {varName
                                        .replace(/_/g, " ")
                                        .replace(/\b\w/g, (l) =>
                                          l.toUpperCase()
                                        )}
                                    </label>
                                    <Input
                                      placeholder={`Enter ${varName}`}
                                      value={app.vars[varName] || ""}
                                      onChange={(e) =>
                                        handleAppVarChange(
                                          index,
                                          varName,
                                          e.target.value
                                        )
                                      }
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
                              Variables:{" "}
                              {Object.entries(app.vars)
                                .map(([key, value]) => `${key}=${value}`)
                                .join(", ")}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/vdesktops")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Virtual Desktop
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
