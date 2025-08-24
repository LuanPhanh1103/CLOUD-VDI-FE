import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JobStatusBadgeProps {
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  className?: string;
}

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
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
          icon: Clock,
          text: 'Unknown',
          className: 'bg-gray-100 text-gray-800 border-gray-200'
        };
    }
  };

  const config = getStatusConfig();
  const IconComponent = config.icon;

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
      
      {status === 'RUNNING' && (
        <div className="flex items-center gap-2">
          <Progress 
            value={undefined} 
            className="w-16 h-2"
          />
          <span className="text-xs text-gray-500">Processing...</span>
        </div>
      )}
    </div>
  );
}
