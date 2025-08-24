import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Switch } from '../../components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Separator } from '../../components/ui/separator';
import { Badge } from '../../components/ui/badge';
import { X, Plus } from 'lucide-react';
import { appSchema } from '../../lib/validations/app';
import type { AppFormData } from '../../lib/validations/app';
import { App } from '../../types';

interface AppFormProps {
  initialData?: App;
  onSubmit: (data: AppFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const WINDOWS_VERSIONS = [
  'Windows 10',
  'Windows 11',
  'Windows Server 2019',
  'Windows Server 2022',
];

const LINUX_VERSIONS = [
  'Ubuntu 20.04',
  'Ubuntu 22.04',
  'CentOS 7',
  'CentOS 8',
  'Red Hat Enterprise Linux 8',
  'Red Hat Enterprise Linux 9',
];

export const AppForm: React.FC<AppFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(appSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      actionType: initialData.actionType,
      winVersion: initialData.winVersion,
      linuxVersion: initialData.linuxVersion,
      extraVars: initialData.extraVars,
      enabled: initialData.enabled,
    } : {
      name: '',
      actionType: 'CONFIG' as const,
      winVersion: [],
      linuxVersion: [],
      extraVars: [],
      enabled: true,
    },
  });

  const watchedWinVersion = watch('winVersion') || [];
  const watchedLinuxVersion = watch('linuxVersion') || [];
  const watchedExtraVars = watch('extraVars') || [];
  const watchedActionType = watch('actionType');

  const handleAddWinVersion = (version: string) => {
    if (!watchedWinVersion.includes(version)) {
      setValue('winVersion', [...watchedWinVersion, version]);
    }
  };

  const handleRemoveWinVersion = (version: string) => {
    setValue('winVersion', watchedWinVersion.filter(v => v !== version));
  };

  const handleAddLinuxVersion = (version: string) => {
    if (!watchedLinuxVersion.includes(version)) {
      setValue('linuxVersion', [...watchedLinuxVersion, version]);
    }
  };

  const handleRemoveLinuxVersion = (version: string) => {
    setValue('linuxVersion', watchedLinuxVersion.filter(v => v !== version));
  };

  const handleAddExtraVar = () => {
    setValue('extraVars', [...watchedExtraVars, '']);
  };

  const handleRemoveExtraVar = (index: number) => {
    setValue('extraVars', watchedExtraVars.filter((_, i) => i !== index));
  };

  const handleExtraVarChange = (index: number, value: string) => {
    const newExtraVars = [...watchedExtraVars];
    newExtraVars[index] = value;
    setValue('extraVars', newExtraVars);
  };

  const onSubmitForm = async (data: any) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{initialData ? 'Chỉnh sửa App' : 'Tạo App mới'}</CardTitle>
        <CardDescription>
          {initialData ? 'Cập nhật thông tin app' : 'Thêm app mới vào hệ thống'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm as any)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Thông tin cơ bản</h3>
            
            <div className="space-y-2">
              <Label htmlFor="name">Tên App *</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder="Nhập tên app"
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="actionType">Loại hành động *</Label>
              <Select
                value={watchedActionType}
                onValueChange={(value: 'CONFIG' | 'INSTALL') => setValue('actionType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn loại hành động" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CONFIG">CONFIG</SelectItem>
                  <SelectItem value="INSTALL">INSTALL</SelectItem>
                </SelectContent>
              </Select>
              {errors.actionType && (
                <p className="text-sm text-red-500">{errors.actionType.message}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Windows Versions */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Phiên bản Windows *</h3>
            <div className="space-y-2">
              <Label>Chọn phiên bản Windows</Label>
              <div className="flex flex-wrap gap-2">
                {WINDOWS_VERSIONS.map((version) => (
                  <Button
                    key={version}
                    type="button"
                    variant={watchedWinVersion.includes(version) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleAddWinVersion(version)}
                    disabled={watchedWinVersion.includes(version)}
                  >
                    {version}
                  </Button>
                ))}
              </div>
              {errors.winVersion && (
                <p className="text-sm text-red-500">{errors.winVersion.message}</p>
              )}
            </div>

            {watchedWinVersion.length > 0 && (
              <div className="space-y-2">
                <Label>Phiên bản đã chọn:</Label>
                <div className="flex flex-wrap gap-2">
                  {watchedWinVersion.map((version) => (
                    <Badge key={version} variant="secondary" className="flex items-center gap-1">
                      {version}
                      <button
                        type="button"
                        onClick={() => handleRemoveWinVersion(version)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Linux Versions */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Phiên bản Linux *</h3>
            <div className="space-y-2">
              <Label>Chọn phiên bản Linux</Label>
              <div className="flex flex-wrap gap-2">
                {LINUX_VERSIONS.map((version) => (
                  <Button
                    key={version}
                    type="button"
                    variant={watchedLinuxVersion.includes(version) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleAddLinuxVersion(version)}
                    disabled={watchedLinuxVersion.includes(version)}
                  >
                    {version}
                  </Button>
                ))}
              </div>
              {errors.linuxVersion && (
                <p className="text-sm text-red-500">{errors.linuxVersion.message}</p>
              )}
            </div>

            {watchedLinuxVersion.length > 0 && (
              <div className="space-y-2">
                <Label>Phiên bản đã chọn:</Label>
                <div className="flex flex-wrap gap-2">
                  {watchedLinuxVersion.map((version) => (
                    <Badge key={version} variant="secondary" className="flex items-center gap-1">
                      {version}
                      <button
                        type="button"
                        onClick={() => handleRemoveLinuxVersion(version)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Extra Variables */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Biến môi trường</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddExtraVar}
              >
                <Plus size={16} className="mr-2" />
                Thêm biến
              </Button>
            </div>

            {watchedExtraVars.length > 0 && (
              <div className="space-y-2">
                {watchedExtraVars.map((value, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={value}
                      onChange={(e) => handleExtraVarChange(index, e.target.value)}
                      placeholder="Nhập biến môi trường"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveExtraVar(index)}
                    >
                      <X size={16} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Status */}
          <div className="flex items-center space-x-2">
            <Switch
              id="enabled"
              checked={watch('enabled')}
              onCheckedChange={(checked) => setValue('enabled', checked)}
            />
            <Label htmlFor="enabled">Kích hoạt app</Label>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting || isLoading}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isLoading}
            >
              {isSubmitting || isLoading ? 'Đang xử lý...' : (initialData ? 'Cập nhật' : 'Tạo')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

