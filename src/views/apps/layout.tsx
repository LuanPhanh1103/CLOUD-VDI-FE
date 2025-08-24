import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AppsLayout() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex-1 space-y-4">
        <Outlet />
      </div>
    </div>
  );
}

