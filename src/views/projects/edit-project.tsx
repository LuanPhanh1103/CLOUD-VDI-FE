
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
import { Textarea } from "@/components/ui/textarea";
import { userService } from "@/lib/services/userService";
import { addProjectMemberSchema, updateProjectSchema } from "@/lib/validations";
import { useProjectsStore } from "@/stores/projects-store";
import { useUsersStore } from "@/stores/users-store";
import { ProjectRole } from "@/types/project";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import { toast } from "sonner";

export default function EditProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canCreateProjectMembers, canDeleteProjectMembers } = usePermissions();
  const {
    selectedProject,
    getProjectById,
    updateProject,
    addMember,
    removeMember,
    isLoading,
  } = useProjectsStore();
  const { users, fetchData } = useUsersStore();

  // Separate loading states
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isRemovingMember, setIsRemovingMember] = useState<string | null>(null);
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  const form = useForm({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: { name: "", description: "", ownerId: "" },
  });

  const memberForm = useForm({
    resolver: zodResolver(addProjectMemberSchema),
    defaultValues: { userId: "", projectRole: ProjectRole.MEMBER as const },
  });

  useEffect(() => {
    const loadProject = async () => {
      if (id) {
        try {
          setIsLoadingProject(true);
          await getProjectById(id);
        } catch (error: any) {
          const errorMessage = error?.response?.data?.message || error?.message || "Failed to load project";
          toast.error(errorMessage);
          console.error('Failed to load project:', error);
        } finally {
          setIsLoadingProject(false);
        }
      }
    };

    loadProject();
    
    // Load users
    const loadUsers = async () => {
      try {
        setIsLoadingUsers(true);
        await fetchData(1, 100);
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || error?.message || "Failed to load users";
        toast.error(errorMessage);
        console.error('Failed to load users:', error);
      } finally {
        setIsLoadingUsers(false);
      }
    };
    
    loadUsers();
  }, [id, getProjectById, fetchData]);

  useEffect(() => {
    if (selectedProject) {
      form.reset({
        name: selectedProject.name,
        description: selectedProject.description ?? "",
        ownerId: selectedProject.owner.id,
      });
    }
  }, [
    selectedProject,
    form,
    selectedProject?.name,
    selectedProject?.description,
    selectedProject?.owner?.id,
  ]);

  // State for searchable users
  const [searchableUsers, setSearchableUsers] = useState<
    Array<{
      value: string;
      label: string;
      description: string;
    }>
  >([]);
  const [isSearching, setIsSearching] = useState(false);

  // Convert users to options for SingleSelectSearchable
  const userOptions = useMemo(() => {
    return users.map((user) => ({
      value: user.id,
      label: `${user.firstName} ${user.lastName}`,
      description: `@${user.username}`,
    }));
  }, [users]);

  const availableUserOptions = useMemo(() => {
    const memberIds = new Set(
      (selectedProject?.members ?? []).map((m) => m.id)
    );
    return userOptions.filter((option) => !memberIds.has(option.value));
  }, [userOptions, selectedProject]);

  // Handle search for users
  const handleUserSearch = useCallback(
    async (searchTerm: string) => {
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
      } catch (error: any) {
        console.error("Error searching users:", error);
        const errorMessage = error?.response?.data?.message || error?.message || "Failed to search users";
        toast.error(errorMessage);
        setSearchableUsers([]);
      } finally {
        setIsSearching(false);
      }
    },
    [setSearchableUsers, setIsSearching]
  );

  if (!id) return null;

  if (isLoadingProject || isLoadingUsers) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span>{isLoadingProject ? "Loading project..." : "Loading users..."}</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Project</h1>
          <p className="text-gray-600">
            Update project details and manage members
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
              <CardDescription>Update basic information</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(async (data) => {
                    try {
                      setIsUpdatingProject(true);
                      await updateProject(id, data);
                      toast.success("Project updated successfully");
                      // Refresh project data to get updated information
                      try {
                        await getProjectById(id);
                      } catch (error) {
                        console.error('Failed to refresh project data:', error);
                      }
                    } catch (error: any) {
                      const errorMessage = error?.response?.data?.message || error?.message || "Failed to update project";
                      toast.error(errorMessage);
                      console.error('Failed to update project:', error);
                    } finally {
                      setIsUpdatingProject(false);
                    }
                  })}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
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
                          <Textarea
                            rows={4}
                            placeholder="Enter description"
                            {...field}
                          />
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
                        <FormLabel>Owner</FormLabel>
                        <FormControl>
                          <SingleSelectSearchable
                            options={
                              searchableUsers.length > 0
                                ? searchableUsers
                                : userOptions
                            }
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
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate(-1)}
                      disabled={isUpdatingProject}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={isUpdatingProject}
                    >
                      {isUpdatingProject ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Members</CardTitle>
              <CardDescription>Add or remove project members</CardDescription>
            </CardHeader>
            <CardContent>
              {canCreateProjectMembers() && (
              <Form {...memberForm}>
                <form
                  onSubmit={memberForm.handleSubmit(async (data) => {
                    try {
                      setIsAddingMember(true);
                      await addMember(id, data as any);
                      toast.success("Member added successfully");
                      // Refresh project data to get updated members list
                      try {
                        await getProjectById(id);
                      } catch (error) {
                        console.error('Failed to refresh project data:', error);
                      }
                      // Reset form
                      memberForm.reset({
                        userId: "",
                        projectRole: ProjectRole.MEMBER,
                      });
                      // Clear search results
                      setSearchableUsers([]);
                    } catch (error: any) {
                      const errorMessage = error?.response?.data?.message || error?.message || "Failed to add member";
                      toast.error(errorMessage);
                      console.error('Failed to add member:', error);
                    } finally {
                      setIsAddingMember(false);
                    }
                  })}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={memberForm.control}
                      name="userId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>User</FormLabel>
                          <FormControl>
                            <SingleSelectSearchable
                              options={
                                searchableUsers.length > 0
                                  ? searchableUsers
                                  : availableUserOptions
                              }
                              value={field.value}
                              onChange={field.onChange}
                              onSearch={handleUserSearch}
                              isLoading={isSearching}
                              searchDelay={300}
                              minSearchLength={2}
                              placeholder="Select user"
                              searchPlaceholder="Search users..."
                              emptyText="No users found"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={memberForm.control}
                      name="projectRole"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <FormControl>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={ProjectRole.MEMBER}>
                                  Member
                                </SelectItem>
                                <SelectItem value={ProjectRole.OWNER}>
                                  Owner
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end">
                    {canCreateProjectMembers() && (
                      <Button
                        type="submit"
                        disabled={isAddingMember}
                      >
                        {isAddingMember ? "Adding..." : "Add Member"}
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
              )}

              <div className="mt-6 space-y-3">
                {(selectedProject?.members ?? []).map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between border rounded-xl p-3"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">
                          {member.firstName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">
                          {member.firstName} {member.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {member.email}
                        </div>
                      </div>
                    </div>
                    <div>
                      {canDeleteProjectMembers() && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            try {
                              setIsRemovingMember(member.id);
                              await removeMember(id, member.id);
                              toast.success("Member removed successfully");
                              // Refresh project data to get updated members list
                              try {
                                await getProjectById(id);
                              } catch (error) {
                                console.error('Failed to refresh project data:', error);
                              }
                              // Clear search results
                              setSearchableUsers([]);
                            } catch (error: any) {
                              const errorMessage = error?.response?.data?.message || error?.message || "Failed to remove member";
                              toast.error(errorMessage);
                              console.error('Failed to remove member:', error);
                            } finally {
                              setIsRemovingMember(null);
                            }
                          }}
                          disabled={isRemovingMember === member.id}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
