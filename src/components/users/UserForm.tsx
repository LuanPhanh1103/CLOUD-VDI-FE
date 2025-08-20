import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateUserFormData, UpdateUserFormData, createUserSchema, updateUserSchema } from "@/lib/validations";
import { User } from "@/types/user";

interface UserFormProps {
  user?: User;
  onSubmit: (data: CreateUserFormData | UpdateUserFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const defaultRoles = [
  { name: "User", description: "Standard user with basic permissions" },
  { name: "Manager", description: "Manager with elevated permissions" },
  { name: "Admin", description: "Administrator with full permissions" },
];

export function UserForm({ user, onSubmit, onCancel, isLoading }: UserFormProps) {
  const isEditing = !!user;
  const schema = isEditing ? updateUserSchema : createUserSchema;
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    watch,
  } = useForm<CreateUserFormData | UpdateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: user ? {
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      gender: user.gender,
      age: user.age,
      roles: user.roles,
      virtualDesktops: user.virtualDesktops,
    } : {
      username: "",
      firstName: "",
      lastName: "",
      email: "",
      gender: "MALE" as const,
      age: "",
      roles: [{ name: "User", description: "Standard user with basic permissions", permissions: [] }],
      virtualDesktops: [],
    },
    mode: "onChange",
  });

  const watchedRoles = watch("roles");

  const addRole = () => {
    const currentRoles = watch("roles") || [];
    setValue("roles", [
      ...currentRoles,
      { name: "", description: "", permissions: [] }
    ]);
  };

  const removeRole = (index: number) => {
    const currentRoles = watch("roles") || [];
    if (currentRoles.length > 1) {
      const newRoles = currentRoles.filter((_, i) => i !== index);
      setValue("roles", newRoles);
    }
  };

  const updateRole = (index: number, field: keyof typeof defaultRoles[0], value: string) => {
    const currentRoles = watch("roles") || [];
    const updatedRoles = [...currentRoles];
    updatedRoles[index] = { ...updatedRoles[index], [field]: value };
    setValue("roles", updatedRoles);
  };

  const handleFormSubmit = async (data: CreateUserFormData | UpdateUserFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      // Error is handled by the parent component
      console.error("Form submission error:", error);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit User" : "Create New User"}</CardTitle>
        <CardDescription>
          {isEditing ? "Update user information" : "Add a new user to the system"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Basic Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  {...register("firstName")}
                  placeholder="Enter first name"
                />
                {errors.firstName && (
                  <p className="text-sm text-red-600">{errors.firstName.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  {...register("lastName")}
                  placeholder="Enter last name"
                />
                {errors.lastName && (
                  <p className="text-sm text-red-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                {...register("username")}
                placeholder="Enter username"
              />
              {errors.username && (
                <p className="text-sm text-red-600">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="Enter email address"
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select
                  value={watch("gender")}
                  onValueChange={(value) => setValue("gender", value as "MALE" | "FEMALE" | "OTHER")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="text-sm text-red-600">{errors.gender.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  {...register("age")}
                  placeholder="Enter age"
                />
                {errors.age && (
                  <p className="text-sm text-red-600">{errors.age.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Roles */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Roles *</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRole}
              >
                Add Role
              </Button>
            </div>
            
            <div className="space-y-3">
              {watchedRoles?.map((role, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 border rounded-lg">
                  <div className="flex-1 space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor={`role-name-${index}`}>Role Name *</Label>
                      <Input
                        id={`role-name-${index}`}
                        value={role.name}
                        onChange={(e) => updateRole(index, "name", e.target.value)}
                        placeholder="Enter role name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor={`role-description-${index}`}>Description *</Label>
                      <Textarea
                        id={`role-description-${index}`}
                        value={role.description}
                        onChange={(e) => updateRole(index, "description", e.target.value)}
                        placeholder="Enter role description"
                        rows={2}
                      />
                    </div>
                  </div>
                  
                  {watchedRoles && watchedRoles.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeRole(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            {errors.roles && (
              <p className="text-sm text-red-600">{errors.roles.message}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid || isLoading}
            >
              {isLoading ? "Saving..." : isEditing ? "Update User" : "Create User"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
