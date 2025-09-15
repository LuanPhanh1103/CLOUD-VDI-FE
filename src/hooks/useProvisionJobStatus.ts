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
const PROVISION_JOB_STATUS_BACKUP_KEY = "provision_job_status_backup";
const POLLING_INTERVAL = 30000; // 30 seconds as requested

export const useProvisionJobStatus = () => {
  const [jobStatuses, setJobStatuses] = useState<ProvisionJobStatusState>({});
  const [isPolling, setIsPolling] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const jobStatusesRef = useRef<ProvisionJobStatusState>({});

  // Load job statuses from localStorage on mount and refresh them
  useEffect(() => {
    const loadAndRefreshJobs = async () => {
      let savedStatuses = localStorage.getItem(PROVISION_JOB_STATUS_KEY);
      
      // If main key is empty, try backup
      if (!savedStatuses) {
        console.log('Main provision_job_status not found, checking backup...');
        savedStatuses = localStorage.getItem(PROVISION_JOB_STATUS_BACKUP_KEY);
        if (savedStatuses) {
          console.log('Restoring from backup...');
          // Restore from backup to main key
          localStorage.setItem(PROVISION_JOB_STATUS_KEY, savedStatuses);
        }
      }
      
      if (savedStatuses) {
        try {
          const parsed = JSON.parse(savedStatuses) as ProvisionJobStatusState;
          jobStatusesRef.current = parsed;
          setJobStatuses(parsed);
          
          // Check if there are active jobs
          const activeJobIds = Object.keys(parsed).filter(k => {
            const job = parsed[k];
            return job.status === 'PENDING' || job.status === 'RUNNING';
          });
          
          if (activeJobIds.length > 0) {
            console.log('Found active jobs on mount, refreshing statuses:', activeJobIds);
            
            // Refresh status for each active job
            for (const jobId of activeJobIds) {
              try {
                const response = await provisionService.getJobStatus(jobId);
                const jobData = response.data.result;
                if (jobData) {
                  console.log(`Refreshed job ${jobId}:`, jobData.status);
                  updateJobStatus(jobId, jobData.status, jobData);
                }
              } catch (error) {
                console.error(`Failed to refresh job status for ${jobId}:`, error);
              }
            }
            
            // Start polling after refresh
            setTimeout(() => startPolling(), 500);
          }
        } catch (error) {
          console.error("Failed to parse provision job statuses from localStorage:", error);
        }
      } else {
        console.log('No provision job statuses found in localStorage');
      }
    };
    
    loadAndRefreshJobs();
  }, []);

  useEffect(() => {
    const data = JSON.stringify(jobStatuses);
    // Save to both main and backup keys
    localStorage.setItem(PROVISION_JOB_STATUS_KEY, data);
    localStorage.setItem(PROVISION_JOB_STATUS_BACKUP_KEY, data);
    jobStatusesRef.current = jobStatuses;
  }, [jobStatuses]);


  const updateJobStatus = useCallback(
    (jobId: string, status: ProvisionJobStatus["result"]["status"], data?: ProvisionJobStatus["result"]) => {
      const next: ProvisionJobStatusState = {
        ...jobStatusesRef.current,
        [jobId]: {
          status,
          lastUpdated: Date.now(),
          data,
        },
      };
      jobStatusesRef.current = next;
      const jsonData = JSON.stringify(next);
      localStorage.setItem(PROVISION_JOB_STATUS_KEY, jsonData);
      localStorage.setItem(PROVISION_JOB_STATUS_BACKUP_KEY, jsonData);
      setJobStatuses(next);
    },
    []
  );

  const addJob = useCallback(async (jobId: string) => {
    // Avoid duplicate jobs with same ID
    if (jobStatusesRef.current[jobId]) {
      console.log('Job already exists:', jobId);
      return;
    }
    
    console.log('Adding new job:', jobId);
    
    // Add job with PENDING status first
    const next: ProvisionJobStatusState = {
      ...jobStatusesRef.current,
      [jobId]: {
        status: "PENDING",
        lastUpdated: Date.now(),
      },
    };
    jobStatusesRef.current = next;
    const jsonData = JSON.stringify(next);
    localStorage.setItem(PROVISION_JOB_STATUS_KEY, jsonData);
    localStorage.setItem(PROVISION_JOB_STATUS_BACKUP_KEY, jsonData);
    setJobStatuses(next);
    
    console.log('Job saved to localStorage:', jobId);

    // Immediately pull status and update
    try {
      console.log('Fetching initial job status for:', jobId);
      const response = await provisionService.getJobStatus(jobId);
      const jobData = response.data.result;

      if (jobData) {
        console.log('Got job data:', jobData);
        updateJobStatus(jobId, jobData.status, jobData);
      }
    } catch (error) {
      console.error(`Failed to get initial job status for ${jobId}:`, error);
    }
    
    // Start polling immediately
    startPolling();
  }, [updateJobStatus]);

  const removeJob = useCallback((jobId: string) => {
    setJobStatuses((prev) => {
      const updated = { ...prev };
      delete updated[jobId];
      // keep refs and storage in sync immediately
      jobStatusesRef.current = updated;
      const jsonData = JSON.stringify(updated);
      localStorage.setItem(PROVISION_JOB_STATUS_KEY, jsonData);
      localStorage.setItem(PROVISION_JOB_STATUS_BACKUP_KEY, jsonData);
      return updated;
    });
  }, []);

  const checkJobStatus = useCallback(
    async (jobId: string) => {
      try {
        const response = await provisionService.getJobStatus(jobId);
        const jobData = response.data.result;

        if (jobData) {
          updateJobStatus(jobId, jobData.status, jobData);

          if (jobData.status === "SUCCESS" || jobData.status === "FAILED") {
            setTimeout(() => removeJob(jobId), 60000);
          }
        }
      } catch (error) {
        console.error(`Failed to check provision job status for ${jobId}:`, error);
      }
    },
    [updateJobStatus, removeJob]
  );

  const startPolling = useCallback(() => {
    if (isPolling || pollingRef.current) return;

    setIsPolling(true);
    pollingRef.current = setInterval(() => {
      const currentStatuses = jobStatusesRef.current;
      const activeJobs = Object.keys(currentStatuses).filter((jobId) => {
        const job = currentStatuses[jobId];
        return job.status === "PENDING" || job.status === "RUNNING";
      });

      activeJobs.forEach((jobId) => {
        checkJobStatus(jobId);
      });

      if (activeJobs.length === 0) {
        setIsPolling(false);
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
          pollingRef.current = null;
        }
      }
    }, POLLING_INTERVAL);
  }, [isPolling, checkJobStatus]);

  // Stop polling
  const stopPolling = useCallback(() => {
    setIsPolling(false);
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  // Clear all jobs from state and localStorage
  const clearAllJobs = useCallback(() => {
    stopPolling();
    jobStatusesRef.current = {};
    setJobStatuses({});
    localStorage.removeItem(PROVISION_JOB_STATUS_KEY);
    localStorage.removeItem(PROVISION_JOB_STATUS_BACKUP_KEY);
  }, [stopPolling]);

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

  // Sync updates from other tabs/components via storage events
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROVISION_JOB_STATUS_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as ProvisionJobStatusState;
          // replace local state with storage value to avoid resurrecting removed jobs
          jobStatusesRef.current = parsed;
          setJobStatuses(parsed);
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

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
    clearAllJobs,
  };
};
