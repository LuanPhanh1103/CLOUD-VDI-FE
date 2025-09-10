import { provisionService } from "@/lib/services/provisionService";
import { ProvisionJobStatus } from "@/types/provision";
import { useCallback, useEffect, useRef, useState } from "react";

interface ProvisionJobStatusState {
  [jobId: string]: {
    status: ProvisionJobStatus["result"]["status"];
    lastUpdated: number;
    data?: ProvisionJobStatus["result"];
  };
}

const PROVISION_JOB_STATUS_KEY = "provision_job_status";
const POLLING_INTERVAL = 30000; // 30 seconds as requested

export const useProvisionJobStatus = () => {
  const [jobStatuses, setJobStatuses] = useState<ProvisionJobStatusState>({});
  const [isPolling, setIsPolling] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Load job statuses from localStorage on mount
  useEffect(() => {
    const savedStatuses = localStorage.getItem(PROVISION_JOB_STATUS_KEY);
    if (savedStatuses) {
      try {
        setJobStatuses(JSON.parse(savedStatuses));
      } catch (error) {
        console.error("Failed to parse provision job statuses from localStorage:", error);
      }
    }
  }, []);

  // Save job statuses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(PROVISION_JOB_STATUS_KEY, JSON.stringify(jobStatuses));
  }, [jobStatuses]);


  // Update job status
  const updateJobStatus = useCallback(
    (jobId: string, status: ProvisionJobStatus["result"]["status"], data?: ProvisionJobStatus["result"]) => {
      setJobStatuses((prev) => ({
        ...prev,
        [jobId]: {
          status,
          lastUpdated: Date.now(),
          data,
        },
      }));
    },
    []
  );

  // Add a new job to track
  const addJob = useCallback(async (jobId: string) => {
    setJobStatuses((prev) => ({
      ...prev,
      [jobId]: {
        status: "PENDING",
        lastUpdated: Date.now(),
      },
    }));

    // Get job status immediately after adding
    try {
      const response = await provisionService.getJobStatus(jobId);
      const jobData = response.data.result;

      if (jobData) {
        updateJobStatus(jobId, jobData.status, jobData);
      }
    } catch (error) {
      console.error(`Failed to get initial job status for ${jobId}:`, error);
    }
  }, [updateJobStatus]);

  // Remove a job from tracking
  const removeJob = useCallback((jobId: string) => {
    setJobStatuses((prev) => {
      const newStatuses = { ...prev };
      delete newStatuses[jobId];
      return newStatuses;
    });
  }, []);

  // Check job status for a specific job
  const checkJobStatus = useCallback(
    async (jobId: string) => {
      try {
        const response = await provisionService.getJobStatus(jobId);
        const jobData = response.data.result;

        if (jobData) {
          updateJobStatus(jobId, jobData.status, jobData);

          // If job is completed (SUCCESS or FAILED), remove it from tracking after some time
          if (jobData.status === "SUCCESS" || jobData.status === "FAILED") {
            setTimeout(() => removeJob(jobId), 60000); // Remove after 1 minute
          }
        }
      } catch (error) {
        console.error(`Failed to check provision job status for ${jobId}:`, error);
      }
    },
    [updateJobStatus, removeJob]
  );

  // Start polling for all active jobs
  const startPolling = useCallback(() => {
    if (isPolling || pollingRef.current) return;

    setIsPolling(true);
    pollingRef.current = setInterval(() => {
      const activeJobs = Object.keys(jobStatuses).filter(
        (jobId) => {
          const job = jobStatuses[jobId];
          return job.status === "PENDING" || job.status === "RUNNING";
        }
      );

      activeJobs.forEach((jobId) => {
        checkJobStatus(jobId);
      });

      // Stop polling if no active jobs
      if (activeJobs.length === 0) {
        setIsPolling(false);
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
      }
    }, POLLING_INTERVAL);
  }, [isPolling, jobStatuses, checkJobStatus]);

  // Stop polling
  const stopPolling = useCallback(() => {
    setIsPolling(false);
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // Auto-start polling when there are active jobs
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
      stopPolling();
    };
  }, [stopPolling]);

  return {
    jobStatuses,
    addJob,
    removeJob,
    checkJobStatus,
    startPolling,
    stopPolling,
    isPolling,
  };
};
