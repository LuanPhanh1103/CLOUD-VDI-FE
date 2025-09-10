import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Search } from 'lucide-react';
import { appService } from '@/lib/services/appService';
import { App } from '@/types/app';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface VirtualDesktopActionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: 'config' | 'install';
  virtualDesktop: {
    id: string;
    name: string;
    ipLocal: string;
    ipPublic: string;
  } | null;
  onSubmit: (data: any) => void;
}

interface ActionFormData {
  targetIps: string[];
  apps: string[];
  winVersion: string;
  linuxVersion: string | null;
  actionType: 'config' | 'install';
  extraVars: Record<string, any>;
}

export function VirtualDesktopActionDialog({
  isOpen,
  onClose,
  actionType,
  virtualDesktop,
  onSubmit
}: VirtualDesktopActionDialogProps) {
  const [formData, setFormData] = useState<ActionFormData>({
    targetIps: [],
    apps: [],
    winVersion: '',
    linuxVersion: null,
    actionType,
    extraVars: {}
  });

  const [availableApps, setAvailableApps] = useState<App[]>([]);
  const [filteredApps, setFilteredApps] = useState<App[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<App | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load available apps based on action type
  useEffect(() => {
    if (isOpen) {
      loadApps();
    }
  }, [isOpen, actionType]);

  // Set initial form data when virtual desktop changes
  useEffect(() => {
    if (virtualDesktop) {
      setFormData(prev => ({
        ...prev,
        targetIps: [virtualDesktop.ipLocal || virtualDesktop.ipPublic],
        actionType
      }));
    }
  }, [virtualDesktop, actionType]);

  const loadApps = async () => {
    try {
      setIsLoading(true);
      const response = await appService.getApps({ 
        page: 1, 
        limit: 100,
        actionType: actionType.toUpperCase() as 'CONFIG' | 'INSTALL'
      });
      const apps = response.result?.data || [];
      setAvailableApps(apps);
      setFilteredApps(apps);
    } catch (error: any) {
      console.error('Failed to load apps:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load available apps';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchApps = (search: string) => {
    setSearchTerm(search);
    if (!search.trim()) {
      setFilteredApps(availableApps);
    } else {
      const filtered = availableApps.filter(app => 
        app.name.toLowerCase().includes(search.toLowerCase()) ||
        app.code.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredApps(filtered);
    }
  };

  // Get unique versions from selected apps
  const getUniqueWinVersions = () => {
    const selectedAppObjects = availableApps.filter(app => formData.apps.includes(app.code));
    const versions = selectedAppObjects.flatMap(app => app.winVersion || []).filter(Boolean);
    return [...new Set(versions)].sort();
  };

  const getUniqueLinuxVersions = () => {
    const selectedAppObjects = availableApps.filter(app => formData.apps.includes(app.code));
    const versions = selectedAppObjects.flatMap(app => app.linuxVersion || []).filter(Boolean);
    return [...new Set(versions)].sort();
  };

  const handleAddApp = (app: App) => {
    if (actionType === 'config') {
      // For config, only allow one app
      setFormData(prev => ({
        ...prev,
        apps: [app.code],
        winVersion: app.winVersion?.[0] || '',
        linuxVersion: app.linuxVersion?.[0] || null,
        extraVars: {}
      }));
      setSelectedApp(app);
    } else {
      // For install, allow multiple apps
      if (!formData.apps.includes(app.code)) {
        const newApps = [...formData.apps, app.code];
        
        setFormData(prev => ({
          ...prev,
          apps: newApps
        }));
        
        // If this is the first app, set default versions
        if (newApps.length === 1) {
          setFormData(prev => ({ 
            ...prev, 
            winVersion: app.winVersion?.[0] || '',
            linuxVersion: app.linuxVersion?.[0] || null
          }));
        }
      }
    }
  };

  const handleRemoveApp = (appCode: string) => {
    const newApps = formData.apps.filter(code => code !== appCode);
    
    setFormData(prev => ({
      ...prev,
      apps: newApps
    }));
    
    if (actionType === 'config' && selectedApp?.code === appCode) {
      setSelectedApp(null);
      setFormData(prev => ({
        ...prev,
        extraVars: {}
      }));
    }
    
    // If no apps left, reset versions
    if (newApps.length === 0) {
      setFormData(prev => ({
        ...prev,
        winVersion: '',
        linuxVersion: null
      }));
    } else if (newApps.length === 1) {
      // Only one app left, set its versions
      const remainingApp = availableApps.find(app => app.code === newApps[0]);
      setFormData(prev => ({
        ...prev,
        winVersion: remainingApp?.winVersion?.[0] || '',
        linuxVersion: remainingApp?.linuxVersion?.[0] || null
      }));
    }
  };

  const handleExtraVarChange = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      extraVars: {
        ...prev.extraVars,
        [key]: value
      }
    }));
  };

  const handleSubmit = () => {
    if (formData.apps.length === 0) {
      toast.error('Please select at least one app');
      return;
    }

    // Ensure versions are selected if available
    const availableWinVersions = getUniqueWinVersions();
    const availableLinuxVersions = getUniqueLinuxVersions();
    
    if (availableWinVersions.length > 0 && !formData.winVersion) {
      toast.error('Please select a Windows version');
      return;
    }
    
    if (availableLinuxVersions.length > 0 && formData.linuxVersion === null) {
      toast.error('Please select a Linux version');
      return;
    }

    onSubmit(formData);
    onClose();
  };

  const resetForm = () => {
    setFormData({
      targetIps: virtualDesktop ? [virtualDesktop.ipLocal || virtualDesktop.ipPublic] : [],
      apps: [],
      winVersion: '',
      linuxVersion: null,
      actionType,
      extraVars: {}
    });
    setSelectedApp(null);
    setSearchTerm('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // Get available versions for display
  const availableWinVersions = getUniqueWinVersions();
  const availableLinuxVersions = getUniqueLinuxVersions();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {actionType === 'config' ? 'Configure' : 'Install'} Virtual Desktop
          </DialogTitle>
          <DialogDescription>
            {actionType === 'config' 
              ? 'Configure applications and settings for the virtual desktop'
              : 'Install applications on the virtual desktop'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Target IPs */}
          <div className="space-y-2">
            <Label>Target IP Addresses</Label>
            <div className="flex flex-wrap gap-2">
              {formData.targetIps.map((ip, index) => (
                <Badge key={index} variant="secondary" className="text-sm">
                  {ip}
                </Badge>
              ))}
            </div>
          </div>

          {/* App Selection */}
          <div className="space-y-4">
            <Label>Applications</Label>
            
            {/* Search Apps */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={`Search ${actionType === 'config' ? 'config' : 'install'} applications...`}
                value={searchTerm}
                onChange={(e) => handleSearchApps(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Available Apps */}
            <div className="max-h-40 overflow-y-auto">
              {isLoading ? (
                <div className="text-center py-4 text-gray-500">Loading apps...</div>
              ) : filteredApps.length === 0 ? (
                <div className="text-center py-4 text-gray-500">No apps found</div>
              ) : (
                <div className="space-y-2">
                  {filteredApps.map((app) => (
                    <div
                      key={app.id}
                      className={`flex items-center justify-between p-2 rounded-md border cursor-pointer hover:bg-gray-50 ${
                        formData.apps.includes(app.code) ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                      onClick={() => handleAddApp(app)}
                    >
                      <div>
                        <div className="font-medium">{app.name}</div>
                        <div className="text-sm text-gray-500">{app.code}</div>
                      </div>
                      {formData.apps.includes(app.code) && (
                        <Badge variant="default" className="text-xs">
                          Selected
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Apps */}
            {formData.apps.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Applications:</Label>
                <div className="flex flex-wrap gap-2">
                  {formData.apps.map((appCode) => {
                    const app = availableApps.find(a => a.code === appCode);
                    return (
                      <Badge key={appCode} variant="outline" className="flex items-center gap-1">
                        {app?.name || appCode}
                        <button
                          onClick={() => handleRemoveApp(appCode)}
                          className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Version Selection - Always show when apps are selected */}
          {formData.apps.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Windows Version</Label>
                {availableWinVersions.length > 0 ? (
                  <Select
                    value={formData.winVersion}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, winVersion: value }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Windows version" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableWinVersions.map((version) => (
                        <SelectItem key={version} value={version}>
                          {version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="px-3 h-9 flex items-center border rounded-md bg-gray-50">
                    <span className="text-sm text-gray-500">No Windows versions available</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Linux Version</Label>
                {availableLinuxVersions.length > 0 ? (
                  <Select
                    value={formData.linuxVersion || undefined}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, linuxVersion: value || null }))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Linux version" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {availableLinuxVersions.map((version) => (
                        <SelectItem key={version} value={version}>
                          {version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="px-3 h-9 flex items-center border rounded-md bg-gray-50">
                    <span className="text-sm text-gray-500">No Linux versions available</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Required Variables - Only for config action */}
          {actionType === 'config' && selectedApp && selectedApp.requiredVars && selectedApp.requiredVars.length > 0 && (
            <div className="space-y-4">
              <Label>Additional Configuration</Label>
              <div className="space-y-3">
                {selectedApp.requiredVars.map((varName) => (
                  <div key={varName} className="space-y-2">
                    <Label htmlFor={varName} className="text-sm font-medium">
                      {varName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Label>
                    <Input
                      id={varName}
                      placeholder={`Enter ${varName}`}
                      value={formData.extraVars[varName] || ''}
                      onChange={(e) => handleExtraVarChange(varName, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {actionType === 'config' ? 'Configure' : 'Install'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
