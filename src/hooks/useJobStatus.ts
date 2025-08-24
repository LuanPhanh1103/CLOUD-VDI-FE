import {
  JobDetail,
  virtualDesktopService,
} from "@/lib/services/virtualDesktopService";
import { useCallback, useEffect, useRef, useState } from "react";

interface JobStatus {
  [virtualDesktopId: string]: {
    jobId: string;
    status: JobDetail["status"];
    lastUpdated: number;
  };
}

const JOB_STATUS_KEY = "vdi_job_status";
const POLLING_INTERVAL = 60000; // 1 minute

export const useJobStatus = () => {
  const [jobStatuses, setJobStatuses] = useState<JobStatus>({});
  const [isPolling, setIsPolling] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Load job statuses from localStorage on mount
  useEffect(() => {
    const savedStatuses = localStorage.getItem(JOB_STATUS_KEY);
    if (savedStatuses) {
      try {
        setJobStatuses(JSON.parse(savedStatuses));
      } catch (error) {
        console.error("Failed to parse job statuses from localStorage:", error);
      }
    }
  }, []);

  // Save job statuses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(JOB_STATUS_KEY, JSON.stringify(jobStatuses));
  }, [jobStatuses]);

  // Add a new job to track
  const addJob = useCallback((virtualDesktopId: string, jobId: string) => {
    setJobStatuses((prev) => ({
      ...prev,
      [virtualDesktopId]: {
        jobId,
        status: "PENDING",
        lastUpdated: Date.now(),
      },
    }));
  }, []);

  // Remove a job from tracking
  const removeJob = useCallback((virtualDesktopId: string) => {
    setJobStatuses((prev) => {
      const newStatuses = { ...prev };
      delete newStatuses[virtualDesktopId];
      return newStatuses;
    });
  }, []);

  // Update job status
  const updateJobStatus = useCallback(
    (virtualDesktopId: string, status: JobDetail["status"]) => {
      setJobStatuses((prev) => ({
        ...prev,
        [virtualDesktopId]: {
          ...prev[virtualDesktopId],
          status,
          lastUpdated: Date.now(),
        },
      }));
    },
    []
  );

  // Check job status for a specific job
  const checkJobStatus = useCallback(
    async (virtualDesktopId: string, jobId: string) => {
      try {
        const response = await virtualDesktopService.getJobDetail(jobId);
        const jobDetail = response.data.result;

        if (jobDetail) {
          updateJobStatus(virtualDesktopId, jobDetail.status);

          // If job is completed (SUCCESS or FAILED), remove it from tracking
          if (jobDetail.status === "SUCCESS" || jobDetail.status === "FAILED") {
            // Keep it for a while to show the final status, then remove
            setTimeout(() => removeJob(virtualDesktopId), 20000); // Remove after 10 seconds
          }
        }
      } catch (error) {
        console.error(`Failed to check job status for ${jobId}:`, error);
      }
    },
    [updateJobStatus, removeJob]
  );

  // Start polling for all active jobs
  const startPolling = useCallback(() => {
    if (isPolling) return;

    setIsPolling(true);

    const poll = () => {
      const now = Date.now();
      const activeJobs = Object.entries(jobStatuses).filter(([_, job]) => {
        // Only poll for jobs that are still active and haven't been updated recently
        return job.status === "PENDING" || job.status === "RUNNING";
      });

      if (activeJobs.length === 0) {
        setIsPolling(false);
        return;
      }

      // Check status for all active jobs
      activeJobs.forEach(([virtualDesktopId, job]) => {
        if (now - job.lastUpdated >= POLLING_INTERVAL) {
          checkJobStatus(virtualDesktopId, job.jobId);
        }
      });

      // Schedule next poll
      pollingRef.current = setTimeout(poll, POLLING_INTERVAL);
    };

    poll();
  }, [isPolling, jobStatuses, checkJobStatus]);

  // Stop polling
  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
      pollingRef.current = null;
    }
    setIsPolling(false);
  }, []);

  // Start polling when there are active jobs
  useEffect(() => {
    const hasActiveJobs = Object.values(jobStatuses).some(
      (job) => job.status === "PENDING" || job.status === "RUNNING"
    );

    if (hasActiveJobs && !isPolling) {
      startPolling();
    } else if (!hasActiveJobs && isPolling) {
      stopPolling();
    }
  }, [jobStatuses, isPolling, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearTimeout(pollingRef.current);
      }
    };
  }, []);

  return {
    jobStatuses,
    addJob,
    removeJob,
    updateJobStatus,
    checkJobStatus,
    startPolling,
    stopPolling,
    isPolling,
  };
};
