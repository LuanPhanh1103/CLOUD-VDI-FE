'use client';

import React from 'react';
import { Settings, Shield, Bell, Database, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

export default function SettingsPage() {
  const handleComingSoon = (feature: string) => {
    toast.info(`${feature} settings coming soon!`);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Configure your user management system and preferences
        </p>
      </div>

      {/* Settings categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>General Settings</span>
            </CardTitle>
            <CardDescription>
              Basic configuration and system preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">System Name</p>
                  <p className="text-sm text-muted-foreground">User Management System</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('System name')}>
                  Edit
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Time Zone</p>
                  <p className="text-sm text-muted-foreground">UTC-5 (Eastern Time)</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Time zone')}>
                  Change
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Language</p>
                  <p className="text-sm text-muted-foreground">English (US)</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Language')}>
                  Change
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Security Settings</span>
            </CardTitle>
            <CardDescription>
              Authentication and security configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="destructive" className="text-xs">Disabled</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('2FA')}>
                  Enable
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Session Timeout</p>
                  <p className="text-sm text-muted-foreground">24 hours</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Session timeout')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Password Policy</p>
                  <p className="text-sm text-muted-foreground">Strong passwords required</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Password policy')}>
                  Edit
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notifications</span>
            </CardTitle>
            <CardDescription>
              Configure email and system notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="default" className="text-xs">Enabled</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Email notifications')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Security Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="default" className="text-xs">Enabled</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Security alerts')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">System Updates</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="secondary" className="text-xs">Disabled</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('System updates')}>
                  Enable
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Database Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Database & Storage</span>
            </CardTitle>
            <CardDescription>
              Database configuration and backup settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Database Status</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="default" className="text-xs">Connected</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Database status')}>
                  Details
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Automatic Backups</p>
                  <p className="text-sm text-muted-foreground">Daily at 2:00 AM</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Backup settings')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Data Retention</p>
                  <p className="text-sm text-muted-foreground">90 days</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Data retention')}>
                  Change
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Management Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>User Management Configuration</span>
          </CardTitle>
          <CardDescription>
            User registration, roles, and permissions settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">User Registration</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="default" className="text-xs">Enabled</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('User registration')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Default User Role</p>
                  <p className="text-sm text-muted-foreground">User</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Default role')}>
                  Edit
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Verification</p>
                  <p className="text-sm text-muted-foreground">
                    <Badge variant="default" className="text-xs">Required</Badge>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Email verification')}>
                  Configure
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Account Lockout</p>
                  <p className="text-sm text-muted-foreground">5 failed attempts</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleComingSoon('Account lockout')}>
                  Configure
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
