import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UserForm } from "./UserForm";
import { User } from "@/types/user";
import { CreateUserFormData, UpdateUserFormData } from "@/lib/validations";
import { useUsersStore } from "@/stores/users-store";

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User;
  mode: "create" | "edit";
}

export function UserDialog({ open, onOpenChange, user, mode }: UserDialogProps) {
  const { createUser, updateUser, isLoading } = useUsersStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: CreateUserFormData | UpdateUserFormData) => {
    try {
      setIsSubmitting(true);
      
      if (mode === "create") {
        await createUser(data as CreateUserFormData);
      } else if (mode === "edit" && user) {
        await updateUser(user.id, data as UpdateUserFormData);
      }
      
      onOpenChange(false);
    } catch (error:any) {
      // Error is already handled by the store
      console.error("Dialog submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New User" : "Edit User"}
          </DialogTitle>
        </DialogHeader>
        
        <UserForm
          user={user}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isSubmitting || isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
