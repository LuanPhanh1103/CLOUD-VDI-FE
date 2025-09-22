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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SingleSelectSearchable } from "@/components/ui/single-select-searchable";
import { usePermissions } from "@/hooks/usePermissions";
import { userService } from "@/lib/services/userService";
import { addProjectMemberSchema } from "@/lib/validations";
import { useProjectsStore } from "@/stores/projects-store";
import { useUsersStore } from "@/stores/users-store";
import { ProjectRole } from "@/types/project";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useRegionStore } from "@/stores/region-store";

export default function ProjectMembersPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canCreateProjectMembers, canDeleteProjectMembers } = usePermissions();
  const { selectedProject, getProjectById, addMember, removeMember, isLoading } = useProjectsStore();
  const { users, fetchData } = useUsersStore();

  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isRemovingMember, setIsRemovingMember] = useState<string | null>(null);
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const { currentRegion } = useRegionStore();

  const memberForm = useForm({
    resolver: zodResolver(addProjectMemberSchema),
    defaultValues: { userId: "", projectRole: ProjectRole.MEMBER as const },
  });

  useEffect(() => {
    const loadProject = async () => {
      if (!id) return;
      try {
        setIsLoadingProject(true);
        await getProjectById(id);
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || error?.message || "Failed to load project";
        toast.error(errorMessage);
      } finally {
        setIsLoadingProject(false);
      }
    };

    const loadUsers = async () => {
      try {
        setIsLoadingUsers(true);
        await fetchData(1, 100);
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || error?.message || "Failed to load users";
        toast.error(errorMessage);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    loadProject();
    loadUsers();
  }, [id, getProjectById, fetchData]);

  // Refetch project when region changes
  useEffect(() => {
    if (!id) return;
    getProjectById(id);
  }, [currentRegion]);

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
    const memberIds = new Set((selectedProject?.members ?? []).map((m) => m.id));
    return userOptions.filter((option) => !memberIds.has(option.value));
  }, [userOptions, selectedProject]);

  const handleUserSearch = useCallback(async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      setSearchableUsers([]);
      return;
    }
    setIsSearching(true);
    try {
      const response = await userService.searchUsers(searchTerm, 20);
      if (response.data.code === 1000 && response.data.result?.data) {
        const searchResults = response.data.result.data.map((user: any) => ({
          value: user.id,
          label: `${user.firstName} ${user.lastName}`,
          description: `@${user.username}`,
        }));
        setSearchableUsers(searchResults);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to search users";
      toast.error(errorMessage);
      setSearchableUsers([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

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

  const isOwner = (userId: string) => selectedProject?.owner?.id === userId;

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Project Members</h1>
            <p className="text-gray-600">Manage members for project: {selectedProject?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
            <Button variant="secondary" onClick={() => navigate(`/projects/${id}/edit`)}>Edit Project</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Add Member</CardTitle>
              <CardDescription>Add a user to this project</CardDescription>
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
                        try {
                          await getProjectById(id);
                        } catch (error) {}
                        memberForm.reset({ userId: "", projectRole: ProjectRole.MEMBER });
                        setSearchableUsers([]);
                      } catch (error: any) {
                        const errorMessage = error?.response?.data?.message || error?.message || "Failed to add member";
                        toast.error(errorMessage);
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
                                options={searchableUsers.length > 0 ? searchableUsers : availableUserOptions}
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
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value={ProjectRole.MEMBER}>Member</SelectItem>
                                  <SelectItem value={ProjectRole.OWNER}>Owner</SelectItem>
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
                        <Button type="submit" disabled={isAddingMember}>
                          {isAddingMember ? "Adding..." : "Add Member"}
                        </Button>
                      )}
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Members</CardTitle>
              <CardDescription>List of project members with roles</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mt-2 space-y-3">
                {(selectedProject?.members ?? []).map((member) => {
                  const memberIsOwner = isOwner(member.id);
                  return (
                    <div key={member.id} className="flex items-center justify-between border rounded-xl p-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{member.firstName.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {member.firstName} {member.lastName}
                            <span className={`text-xs px-2 py-0.5 rounded-full ${memberIsOwner ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-700"}`}>
                              {memberIsOwner ? "Owner" : "Member"}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">{member.email}</div>
                        </div>
                      </div>
                      <div>
                        {canDeleteProjectMembers() && !memberIsOwner && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={async () => {
                              try {
                                setIsRemovingMember(member.id);
                                await removeMember(id, member.id);
                                toast.success("Member removed successfully");
                                try {
                                  await getProjectById(id);
                                } catch (error) {}
                                setSearchableUsers([]);
                              } catch (error: any) {
                                const errorMessage = error?.response?.data?.message || error?.message || "Failed to remove member";
                                toast.error(errorMessage);
                              } finally {
                                setIsRemovingMember(null);
                              }
                            }}
                            disabled={isRemovingMember === member.id || isLoading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}


