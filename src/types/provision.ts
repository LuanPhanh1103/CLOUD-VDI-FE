export interface CreateVirtualDesktopRequest {
  vol_type: string;
  base_vol_id: string;
  vol_size: number;
  flavor_id: string;
  count: number;
  name: string;
  cpu: string;
  gpu: string;
  ram: string;
  volumeType: string;
  volumeSize: string;
  hasGPU: "YES" | "NO";
  typeVirtualDesktop: string;
  userId: string;
  projectId: string;
  apps: Array<{
    code: string;
    actionType: "INSTALL" | "CONFIG";
    winVersion: string;
    vars: Record<string, any>;
  }>;
}

export interface ProvisionJobResponse {
  code: number;
  message: string;
  result: {
    jobId: string;
  };
}

export interface ProvisionJobStatus {
  code: number;
  result: {
    jobId: string;
    status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";
    mode: string;
    totalVMs: number;
    successVMs: number;
    failedVMs: number;
    message: string;
    steps: Array<{
      step: string;
      status: string;
      detail: string;
      at: string;
    }>;
    virtualDesktops: Array<{
      id: string;
      name: string;
      ipLocal: string;
      ipPublic: string;
      portLocal: number;
      portPublic: number;
      status: string;
      winrmDisabled: boolean;
      idInstance: string;
      apps: Array<{
        appCode: string;
        actionType: string;
        status: string;
        logPath: string;
      }>;
      steps: Array<{
        step: string;
        status: string;
        detail: string;
        at: string;
      }>;
    }>;
  };
}
