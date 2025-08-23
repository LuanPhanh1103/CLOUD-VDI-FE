"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AlertOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
}

interface AlertDialogContextType {
  showAlert: (options: AlertOptions) => void;
}

const AlertDialogContext = createContext<AlertDialogContextType | undefined>(
  undefined
);

interface AlertDialogProviderProps {
  children: ReactNode;
}

export function AlertDialogProvider({ children }: AlertDialogProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [alertOptions, setAlertOptions] = useState<AlertOptions | null>(null);

  const showAlert = (options: AlertOptions) => {
    setAlertOptions(options);
    setIsOpen(true);
  };

  const handleConfirm = async () => {
    if (alertOptions?.onConfirm) {
      await alertOptions.onConfirm();
    }
    setIsOpen(false);
    setAlertOptions(null);
  };

  const handleCancel = () => {
    if (alertOptions?.onCancel) {
      alertOptions.onCancel();
    }
    setIsOpen(false);
    setAlertOptions(null);
  };

  return (
    <AlertDialogContext.Provider value={{ showAlert }}>
      {children}
      
      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{alertOptions?.title}</AlertDialogTitle>
            {alertOptions?.description && (
              <AlertDialogDescription>
                {alertOptions.description}
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>
              {alertOptions?.cancelText || "Hủy"}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirm}
              className={alertOptions?.variant === "destructive" ? "bg-destructive hover:bg-destructive/90" : ""}
            >
              {alertOptions?.confirmText || "Xác nhận"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AlertDialogContext.Provider>
  );
}

export function useAlertDialog() {
  const context = useContext(AlertDialogContext);
  if (context === undefined) {
    throw new Error("useAlertDialog must be used within an AlertDialogProvider");
  }
  return context;
} 
