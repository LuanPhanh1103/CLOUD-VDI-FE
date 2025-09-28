import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, Monitor, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { useVirtualDesktopsStore } from '@/stores/virtual-desktops-store';
import { SingleSelectSearchable } from '@/components/ui/single-select-searchable';
import { User } from '@/types/user';
import { userService } from '@/lib/services/userService';
import { toast } from 'sonner';
import { updateVirtualDesktopSchema, type UpdateVirtualDesktopFormData } from '@/lib/validations';

export default function EditVirtualDesktopPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getVirtualDesktopById, updateVirtualDesktop } = useVirtualDesktopsStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm<UpdateVirtualDesktopFormData>({
    resolver: zodResolver(updateVirtualDesktopSchema),
    defaultValues: {
      name: '',
      userId: '',
      domainAccountPassword: '',
    }
  });

  // Load users for combobox
  const loadUsers = async (searchTerm: string = '') => {
    try {
      setIsLoadingUsers(true);
      const response = await userService.searchUsers(searchTerm, 50);
      setUsers(response.data.result.data || []);
    } catch (error: any) {
      console.error('Failed to load users:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load users';
      toast.error(errorMessage);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    const loadVirtualDesktop = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const virtualDesktop = await getVirtualDesktopById(id);
        if (virtualDesktop) {
          reset({
            name: virtualDesktop.name || '',
            userId: virtualDesktop.user?.id || '',
            domainAccountPassword: virtualDesktop.domainAccountPassword || '',
          });
        }
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to load virtual desktop details';
        toast.error(errorMessage);
        navigate('/virtual-desktops');
      } finally {
        setIsLoading(false);
      }
    };

    loadVirtualDesktop();
    loadUsers(); // Load initial users
  }, [id, getVirtualDesktopById, navigate, reset]);

  const onSubmit = async (data: UpdateVirtualDesktopFormData) => {
    if (!id) return;
    
    try {
      await updateVirtualDesktop(id, data);
      toast.success('Virtual desktop updated successfully');
      navigate('/virtual-desktops');
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update virtual desktop';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading virtual desktop...</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/virtual-desktops')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Virtual Desktop</h1>
            <p className="text-gray-600">
              Update virtual desktop configuration and user assignment
            </p>
          </div>
        </div>

        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Monitor className="h-5 w-5" />
              <span>Virtual Desktop Information</span>
            </CardTitle>
            <CardDescription>
              Modify the virtual desktop settings and assign to a user
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Name Field */}
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Enter virtual desktop name"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>


              {/* User Selection Field */}
              <div className="space-y-2">
                <Label htmlFor="userId">User</Label>
                <Controller
                  name="userId"
                  control={control}
                  render={({ field }) => (
                    <SingleSelectSearchable
                      placeholder="Search and select a user..."
                      options={users.map(user => {
                        const roleNames = Array.isArray(user.roles) && user.roles.length
                          ? user.roles.map(r => r.name).join(', ')
                          : '';
                        const roleSuffix = roleNames ? ` - ${roleNames}` : '';
                        return {
                          value: user.id,
                          label: `${user.firstName} ${user.lastName} (${user.email})${roleSuffix}`,
                        };
                      })}
                      value={field.value}
                      onChange={(value) => {
                        field.onChange(value);
                        setValue('userId', value);
                      }}
                      onSearch={loadUsers}
                      isLoading={isLoadingUsers}
                    />
                  )}
                />
                {errors.userId && (
                  <p className="text-sm text-red-500">{errors.userId.message}</p>
                )}
              </div>

              {/* Domain Account Password Field */}
              <div className="space-y-2">
                <Label htmlFor="domainAccountPassword">Domain Account Password</Label>
                <Input
                  id="domainAccountPassword"
                  type="password"
                  {...register('domainAccountPassword')}
                  placeholder="Enter domain account password"
                  className={errors.domainAccountPassword ? 'border-red-500' : ''}
                />
                {errors.domainAccountPassword && (
                  <p className="text-sm text-red-500">{errors.domainAccountPassword.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/virtual-desktops')}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="min-w-[120px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
