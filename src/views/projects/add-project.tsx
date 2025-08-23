import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProjectSchema, type CreateProjectFormData } from "@/lib/validations";
import { useProjectsStore } from "@/stores/projects-store";
import { useUsersStore } from "@/stores/users-store";
import { userService } from "@/lib/services/userService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { SingleSelectSearchable } from "@/components/ui/single-select-searchable";

export default function AddProjectPage() {
  const { createProject, isLoading } = useProjectsStore();
  const { users, fetchUsers } = useUsersStore();
  const navigate = useNavigate();

  // State for searchable users
  const [searchableUsers, setSearchableUsers] = useState<Array<{
    value: string;
    label: string;
    description: string;
  }>>([]);
  const [isSearching, setIsSearching] = useState(false);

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

  useEffect(() => {
    fetchUsers(1, 100);
  }, [fetchUsers]);

  return (
    <MainLayout>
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
                  navigate(`/projects/${project.id}/edit`);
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
    </MainLayout>
  );
}


