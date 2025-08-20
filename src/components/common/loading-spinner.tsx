import React from 'react';
import {LoaderCircle} from "lucide-react";

export function TableLoading() {
  return (
    <div className="flex items-center justify-center py-8">
      <LoaderCircle className="h-6 w-6 text-blue-600 animate-spin"/>
      <span className="ml-2 text-sm text-muted-600">Loading...</span>
    </div>
  );
}
