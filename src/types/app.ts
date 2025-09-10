export interface App {
  id: string;
  code: string;
  name: string;
  actionType: "CONFIG" | "INSTALL";
  winVersion: string[];
  linuxVersion: string[];
  requiredVars: string[];        // Thay thế extraVars
  enabled: boolean;
  runType: "ROLE" | "PLAYBOOK";  // Loại chạy
  roleName: string | null;       // Tên role (khi runType = ROLE)
  playbookPath: string | null;   // Đường dẫn playbook (khi runType = PLAYBOOK)
}