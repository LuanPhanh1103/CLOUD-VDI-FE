import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../../components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { App } from '../../types';
import { usePermissions } from '@/hooks/usePermissions';

interface AppColumnsProps {
  onDelete: (code: string) => void;
  onEdit: (app: App) => void;
}

export const createAppColumns = ({ onDelete, onEdit }: AppColumnsProps): ColumnDef<App>[] => [
  {
    accessorKey: 'code',
    header: 'Code',
    cell: ({ row }) => (
      <div className="font-mono text-sm">
        {row.getValue('code')}
      </div>
    ),
  },
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => (
      <div className="font-medium">
        {row.getValue('name')}
      </div>
    ),
  },
  {
    accessorKey: 'actionType',
    header: 'Action Type',
    cell: ({ row }) => {
      const actionType = row.getValue('actionType') as string;
      return (
        <Badge variant={actionType === 'CONFIG' ? 'default' : 'secondary'}>
          {actionType}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'winVersion',
    header: 'Windows Version',
    cell: ({ row }) => {
      const versions = row.getValue('winVersion') as string[];
      return (
        <div className="flex flex-wrap gap-1">
          {versions.slice(0, 2).map((version, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {version}
            </Badge>
          ))}
          {versions.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{versions.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'linuxVersion',
    header: 'Linux Version',
    cell: ({ row }) => {
      const versions = row.getValue('linuxVersion') as string[];
      return (
        <div className="flex flex-wrap gap-1">
          {versions.slice(0, 2).map((version, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {version}
            </Badge>
          ))}
          {versions.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{versions.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'requiredVars',
    header: 'Required Variables',
    cell: ({ row }) => {
      const requiredVars = row.getValue('requiredVars') as string[];
      if (requiredVars?.length === 0) {
        return <span className="text-muted-foreground text-sm">None</span>;
      }
      return (
        <div className="flex flex-wrap gap-1">
          {requiredVars?.slice(0, 2).map((variable, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {variable}
            </Badge>
          ))}
          {requiredVars?.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{requiredVars?.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'runType',
    header: 'Run Type',
    cell: ({ row }) => {
      const runType = row.getValue('runType') as string;
      return (
        <Badge variant={runType === 'ROLE' ? 'default' : 'secondary'}>
          {runType}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'roleName',
    header: 'Role/Playbook',
    cell: ({ row }) => {
      const app = row.original;
      const value = app.runType === 'ROLE' ? app.roleName : app.playbookPath;
      return (
        <div className="font-mono text-sm max-w-32 truncate" title={value || ''}>
          {value || '-'}
        </div>
      );
    },
  },
  {
    accessorKey: 'enabled',
    header: 'Status',
    cell: ({ row }) => {
      const enabled = row.getValue('enabled') as boolean;
      return (
        <Badge variant={enabled ? 'default' : 'secondary'}>
          {enabled ? 'Enabled' : 'Disabled'}
        </Badge>
      );
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const app = row.original;
      const { canUpdate, canDelete } = usePermissions();

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUpdate('apps') && (
              <DropdownMenuItem onClick={() => onEdit(app)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit App
              </DropdownMenuItem>
            )}
            {canDelete('app') && (
              <DropdownMenuItem
                onClick={() => onDelete(app.id)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
