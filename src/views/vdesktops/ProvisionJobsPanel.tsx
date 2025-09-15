import React, { useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ProvisionJobStatusBadge } from '@/components/common/provision-job-status';
import { useProvisionJobStatus } from '@/hooks/useProvisionJobStatus';
import { Clock, CheckCircle, XCircle, Loader2, X, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ProvisionJobsPanelProps {
  onJobCompleted?: () => void; // Callback to refresh VD list
}

export function ProvisionJobsPanel({ onJobCompleted }: ProvisionJobsPanelProps) {
  const { jobStatuses, removeJob, startPolling, isPolling, clearAllJobs } = useProvisionJobStatus();
  const notifiedRef = useRef<Record<string, 'SUCCESS' | 'FAILED'>>({});

  // Start polling when there are active jobs
  useEffect(() => {
    const activeJobsCount = Object.values(jobStatuses).filter(
      job => job.status === 'PENDING' || job.status === 'RUNNING'
    ).length;

    if (activeJobsCount > 0) {
      startPolling();
    }
  }, [jobStatuses, startPolling]);

  // Check for completed jobs and trigger callback (deduplicated toasts)
  useEffect(() => {
    Object.entries(jobStatuses).forEach(([jobId, job]) => {
      const isTerminal = job.status === 'SUCCESS' || job.status === 'FAILED';
      const alreadyNotified = notifiedRef.current[jobId] === job.status;
      if (!isTerminal || alreadyNotified) return;

      if (job.status === 'SUCCESS' && job.data?.virtualDesktops) {
        toast.success(`Virtual Desktop creation completed! Created ${job.data.successVMs} VMs successfully.`);
        onJobCompleted?.();
        notifiedRef.current[jobId] = 'SUCCESS';
        setTimeout(() => removeJob(jobId), 5000);
      } else if (job.status === 'FAILED') {
        toast.error(`Virtual Desktop creation failed: ${job.data?.message || 'Unknown error'}`);
        notifiedRef.current[jobId] = 'FAILED';
        setTimeout(() => removeJob(jobId), 10000);
      }
    });
  }, [jobStatuses, onJobCompleted, removeJob]);

  const activeJobs = Object.entries(jobStatuses).filter(
    ([_, job]) => job.status === 'PENDING' || job.status === 'RUNNING'
  );

  const completedJobs = Object.entries(jobStatuses).filter(
    ([_, job]) => job.status === 'SUCCESS' || job.status === 'FAILED'
  ).slice(0, 3); // Only show last 3 completed jobs

  if (activeJobs.length === 0 && completedJobs.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className={`h-5 w-5 ${isPolling ? 'animate-spin text-blue-500' : 'text-gray-500'}`} />
              Provision Jobs
            </CardTitle>
            <CardDescription>
              Track the status of virtual desktop creation jobs
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {activeJobs.length} Active
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => clearAllJobs()}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear Jobs
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeJobs.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Active Jobs</h4>
            <div className="space-y-2">
              {activeJobs.map(([jobId, job]) => (
                <div key={jobId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">Job {jobId.slice(-8)}</span>
                      <ProvisionJobStatusBadge status={job.status} data={job.data} />
                    </div>
                    {job.data && (
                      <div className="text-xs text-gray-500 space-y-1">
                        {job.data.message && (
                          <div>{job.data.message}</div>
                        )}
                        {job.data.totalVMs > 0 && (
                          <div className="flex items-center gap-2">
                            <Progress
                              value={((job.data.successVMs + job.data.failedVMs) / job.data.totalVMs) * 100}
                              className="flex-1 h-2"
                            />
                            <span>{job.data.successVMs + job.data.failedVMs}/{job.data.totalVMs} VMs</span>
                          </div>
                        )}
                        {/* Show Steps */}
                        {job.data.steps && job.data.steps.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground">Steps:</div>
                            {job.data.steps.map((step, index) => (
                              <div key={index} className="flex items-center gap-2 text-xs">
                                {step.status === 'SUCCESS' ? (
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                ) : step.status === 'FAILED' ? (
                                  <XCircle className="h-3 w-3 text-red-500" />
                                ) : step.status === 'RUNNING' ? (
                                  <Loader2 className="h-3 w-3 text-blue-500 animate-spin" />
                                ) : (
                                  <Clock className="h-3 w-3 text-gray-400" />
                                )}
                                <span className="flex-1">{step.step}</span>
                                <span className="text-muted-foreground">{step.status}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Show Virtual Desktops */}
                        {job.data.virtualDesktops && job.data.virtualDesktops.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground">Virtual Desktops:</div>
                            {job.data.virtualDesktops.map((vd, index) => (
                              <div key={vd.id || index} className="bg-muted/50 rounded p-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-xs">{vd.name}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {vd.status}
                                  </Badge>
                                </div>
                                {vd.ipLocal && (
                                  <div className="text-xs text-muted-foreground">
                                    IP: {vd.ipLocal}:{vd.portLocal}
                                  </div>
                                )}
                                {/* Show VD Steps */}
                                {vd.steps && vd.steps.length > 0 && (
                                  <div className="mt-1 space-y-1">
                                    {vd.steps.slice(-3).map((step, stepIndex) => (
                                      <div key={stepIndex} className="flex items-center gap-1 text-xs">
                                        {step.status === 'SUCCESS' ? (
                                          <CheckCircle className="h-2 w-2 text-green-500" />
                                        ) : step.status === 'FAILED' ? (
                                          <XCircle className="h-2 w-2 text-red-500" />
                                        ) : step.status === 'RUNNING' ? (
                                          <Loader2 className="h-2 w-2 text-blue-500 animate-spin" />
                                        ) : (
                                          <Clock className="h-2 w-2 text-gray-400" />
                                        )}
                                        <span className="text-muted-foreground">{step.step}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground mt-1">
                      Last updated: {new Date(job.lastUpdated).toLocaleTimeString()}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeJob(jobId)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedJobs.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Recent Completed Jobs</h4>
            <div className="space-y-2">
              {completedJobs.map(([jobId, job]) => (
                <div key={jobId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">Job {jobId.slice(-8)}</span>
                      <ProvisionJobStatusBadge status={job.status} data={job.data} />
                    </div>
                    {job.data && job.data.virtualDesktops && job.data.virtualDesktops.length > 0 && (
                      <div className="text-xs text-gray-500">
                        Created: {job.data.virtualDesktops.map(vd => vd.name).join(', ')}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-xs text-gray-400">
                      {new Date(job.lastUpdated).toLocaleTimeString()}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeJob(jobId)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
