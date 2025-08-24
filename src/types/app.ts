export interface App {
  id: string;
  code: string;                     
  name: string;                  
  actionType: "CONFIG" | "INSTALL" 
  winVersion: string[];          
  linuxVersion: string[];       
  extraVars: string[];           
  enabled: boolean;
}