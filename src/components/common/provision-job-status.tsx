import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProvisionJobStatus } from '@/types/provision';

interface ProvisionJobStatusBadgeProps {
  status: ProvisionJobStatus["result"]["status"];
  data?: ProvisionJobStatus["result"];
  className?: string;
}

export function ProvisionJobStatusBadge({ status, data, className }: ProvisionJobStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'PENDING':
        return {
          variant: 'secondary' as const,
          icon: Clock,
          text: 'Pending',
          className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
        };
      case 'RUNNING':
        return {
          variant: 'default' as const,
          icon: Loader2,
          text: 'Running',
          className: 'bg-blue-100 text-blue-800 border-blue-200'
        };
      case 'SUCCESS':
        return {
          variant: 'default' as const,
          icon: CheckCircle,
          text: 'Success',
          className: 'bg-green-100 text-green-800 border-green-200'
        };
      case 'FAILED':
        return {
          variant: 'destructive' as const,
          icon: XCircle,
          text: 'Failed',
          className: 'bg-red-100 text-red-800 border-red-200'
        };
      default:
        return {
          variant: 'secondary' as const,
          icon: AlertCircle,
          text: 'Unknown',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

  const getProgressText = () => {
    if (!data) return '';
    
    if (status === 'SUCCESS' || status === 'FAILED') {
      return `${data.successVMs}/${data.totalVMs} VMs`;
    }
    
    if (status === 'RUNNING') {
      return `${data.successVMs}/${data.totalVMs} VMs`;
    }
    
    return '';
  };

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant={config.variant} 
        className={cn(config.className, className)}
      >
        <IconComponent className={cn(
          "h-3 w-3 mr-1",
          status === 'RUNNING' && "animate-spin"
        )} />
        {config.text}
      </Badge>
      {getProgressText() && (
        <span className="text-xs text-gray-500">
          {getProgressText()}
        </span>
      )}
    </div>
  );
}
