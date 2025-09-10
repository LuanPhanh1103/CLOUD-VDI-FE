import React, { useEffect } from "react";
import { useProvisionJobStatus } from "@/hooks/useProvisionJobStatus";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, Clock, Loader2, X, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface JobStatusMonitorProps {
  onJobCompleted?: () => void; // Callback to refresh VD list
}

export function JobStatusMonitor({ onJobCompleted }: JobStatusMonitorProps) {
  const { jobStatuses, removeJob, startPolling, stopPolling, isPolling } = useProvisionJobStatus();

  // Start polling when component mounts and there are jobs
  useEffect(() => {
    const activeJobs = Object.keys(jobStatuses).filter(
      (jobId) => {
        const job = jobStatuses[jobId];
        return job.status === "PENDING" || job.status === "RUNNING";
      }
    );

    if (activeJobs.length > 0) {
      startPolling();
    }
  }, [jobStatuses, startPolling]);

  // Check for completed jobs and trigger callback
  useEffect(() => {
    Object.entries(jobStatuses).forEach(([jobId, job]) => {
      if (job.status === "SUCCESS" && job.data?.virtualDesktops) {
        // Show success notification
        toast.success(`Virtual Desktop creation completed! Created ${job.data.successVMs} VMs successfully.`);
        
        // Trigger callback to refresh VD list
        onJobCompleted?.();
        
        // Auto-remove job after 5 seconds
        setTimeout(() => removeJob(jobId), 5000);
      } else if (job.status === "FAILED") {
        // Show error notification
        toast.error(`Virtual Desktop creation failed: ${job.data?.message || 'Unknown error'}`);
        
        // Auto-remove job after 10 seconds for failed jobs
        setTimeout(() => removeJob(jobId), 10000);
      }
    });
  }, [jobStatuses, onJobCompleted, removeJob]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "FAILED":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "RUNNING":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case "PENDING":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-500";
      case "FAILED":
        return "bg-red-500";
      case "RUNNING":
        return "bg-blue-500";
      case "PENDING":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const activeJobs = Object.entries(jobStatuses).filter(
    ([_, job]) => job.status === "PENDING" || job.status === "RUNNING" || 
                  (job.status === "SUCCESS" && Date.now() - job.lastUpdated < 30000) ||
                  (job.status === "FAILED" && Date.now() - job.lastUpdated < 60000)
  );

  if (activeJobs.length === 0) {
    return null;
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <RefreshCw className={`h-5 w-5 ${isPolling ? 'animate-spin text-blue-500' : 'text-gray-500'}`} />
            Virtual Desktop Creation Status
          </CardTitle>
          <Badge variant="outline">
            {activeJobs.length} Active Job{activeJobs.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-96">
          <div className="space-y-4">
            {activeJobs.map(([jobId, job]) => (
              <div key={jobId} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(job.status)}
                    <span className="font-medium">Job {jobId.slice(-8)}</span>
                    <Badge variant="outline" className={getStatusColor(job.status)}>
                      {job.status}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeJob(jobId)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {job.data && (
                  <div className="space-y-3">
                    {/* Progress Bar */}
                    {job.data.totalVMs > 0 && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{job.data.successVMs + job.data.failedVMs}/{job.data.totalVMs} VMs</span>
                        </div>
                        <Progress 
                          value={((job.data.successVMs + job.data.failedVMs) / job.data.totalVMs) * 100} 
                          className="h-2"
                        />
                      </div>
                    )}

                    {/* Overall Status */}
                    {job.data.message && (
                      <div className="text-sm text-muted-foreground">
                        {job.data.message}
                      </div>
                    )}

                    {/* Virtual Desktops Status */}
                    {job.data.virtualDesktops && job.data.virtualDesktops.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Virtual Desktops:</h4>
                        {job.data.virtualDesktops.map((vd, index) => (
                          <div key={vd.id || index} className="bg-muted/50 rounded p-2 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{vd.name}</span>
                              <Badge variant="outline" className={getStatusColor(vd.status)}>
                                {vd.status}
                              </Badge>
                            </div>
                            {vd.ipLocal && (
                              <div className="text-xs text-muted-foreground mt-1">
                                IP: {vd.ipLocal}:{vd.portLocal}
                              </div>
                            )}
                            {vd.apps && vd.apps.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Apps: {vd.apps.map(app => `${app.appCode}(${app.status})`).join(', ')}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Steps */}
                    {job.data.steps && job.data.steps.length > 0 && (
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium">Steps:</h4>
                        {job.data.steps.slice(-3).map((step, index) => (
                          <div key={index} className="text-xs text-muted-foreground flex items-center gap-2">
                            {getStatusIcon(step.status)}
                            <span>{step.step}: {step.detail}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-xs text-muted-foreground mt-2">
                  Last updated: {new Date(job.lastUpdated).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
