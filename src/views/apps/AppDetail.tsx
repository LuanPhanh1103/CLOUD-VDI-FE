import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';
import { Button } from '../../components/ui/button';
import { Edit, ArrowLeft } from 'lucide-react';
import { App } from '../../types';

interface AppDetailProps {
  app: App;
  onEdit: (app: App) => void;
  onBack: () => void;
}

export const AppDetail: React.FC<AppDetailProps> = ({ app, onEdit, onBack }) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{app.name}</h1>
            <p className="text-muted-foreground">Mã: {app.code}</p>
          </div>
        </div>
        <Button onClick={() => onEdit(app)}>
          <Edit className="h-4 w-4 mr-2" />
          Chỉnh sửa
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cơ bản</CardTitle>
            <CardDescription>Thông tin chính của ứng dụng</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium">Tên:</span>
              <span>{app.name}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="font-medium">Mã:</span>
              <span className="font-mono">{app.code}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="font-medium">Loại hành động:</span>
              <Badge variant={app.actionType === 'CONFIG' ? 'default' : 'secondary'}>
                {app.actionType}
              </Badge>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="font-medium">Trạng thái:</span>
              <Badge variant={app.enabled ? 'default' : 'secondary'}>
                {app.enabled ? 'Kích hoạt' : 'Vô hiệu hóa'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Windows Versions */}
        <Card>
          <CardHeader>
            <CardTitle>Phiên bản Windows</CardTitle>
            <CardDescription>Hỗ trợ các phiên bản Windows</CardDescription>
          </CardHeader>
          <CardContent>
            {app.winVersion.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {app.winVersion.map((version, index) => (
                  <Badge key={index} variant="outline">
                    {version}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Không có phiên bản Windows nào được hỗ trợ</p>
            )}
          </CardContent>
        </Card>

        {/* Linux Versions */}
        <Card>
          <CardHeader>
            <CardTitle>Phiên bản Linux</CardTitle>
            <CardDescription>Hỗ trợ các phiên bản Linux</CardDescription>
          </CardHeader>
          <CardContent>
            {app.linuxVersion.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {app.linuxVersion.map((version, index) => (
                  <Badge key={index} variant="outline">
                    {version}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Không có phiên bản Linux nào được hỗ trợ</p>
            )}
          </CardContent>
        </Card>

        {/* Extra Variables */}
        <Card>
          <CardHeader>
            <CardTitle>Biến môi trường</CardTitle>
            <CardDescription>Các biến môi trường cần thiết</CardDescription>
          </CardHeader>
          <CardContent>
            {app.extraVars.length > 0 ? (
              <div className="space-y-2">
                {app.extraVars.map((variable, index) => (
                  <div key={index} className="p-2 bg-muted rounded-md">
                    <code className="text-sm">{variable}</code>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Không có biến môi trường nào được định nghĩa</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Tóm tắt</CardTitle>
          <CardDescription>Thông tin tổng quan về ứng dụng</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{app.winVersion.length}</div>
              <div className="text-sm text-muted-foreground">Phiên bản Windows</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{app.linuxVersion.length}</div>
              <div className="text-sm text-muted-foreground">Phiên bản Linux</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{app.extraVars.length}</div>
              <div className="text-sm text-muted-foreground">Biến môi trường</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{app.actionType}</div>
              <div className="text-sm text-muted-foreground">Loại hành động</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

