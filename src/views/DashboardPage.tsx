import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInitialFetch } from "@/hooks/useInitialFetch";
import { useUsersStore } from "@/stores/users-store";
import { VirtualDesktop } from "@/types/vitural-desktop";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Cpu,
  Eye,
  Globe,
  HardDrive,
  MemoryStick,
  Monitor,
  Network,
  Plus,
  Settings,
  Shield,
  TrendingUp,
  Users,
  Zap
} from "lucide-react";
import { useEffect, useState } from "react";

export function DashboardPage() {
  const { users, fetchData } = useUsersStore();
  const [activeTab, setActiveTab] = useState("overview");

  // Use custom hook to prevent duplicate API calls
  const initialFetch = useInitialFetch(fetchData);

  useEffect(() => {
    initialFetch(1, 5);
  }, [initialFetch]);

  // Mock VDI System Data
  const vdiStats = [
    {
      title: "Total Virtual Desktops Admin",
      value: "1,247",
      change: "+23",
      changeType: "positive" as const,
      icon: Monitor,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Sessions",
      value: "892",
      change: "+15%",
      changeType: "positive" as const,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "GPU Instances",
      value: "156",
      change: "+8",
      changeType: "positive" as const,
      icon: Zap,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "System Load",
      value: "78%",
      change: "+5%",
      changeType: "negative" as const,
      icon: Activity,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  // Helper function to create mock user
  const createMockUser = (
    id: string,
    firstName: string,
    lastName: string,
    email: string,
    username: string,
    gender: "MALE" | "FEMALE",
    age: string
  ) => ({
    id,
    firstName,
    lastName,
    email,
    username,
    gender,
    age,
    roles: [],
    virtualDesktops: [],
  });

  // Helper function to create mock project
  const createMockProject = (
    id: string,
    name: string,
    description: string,
    owner: any
  ) => ({
    id,
    name,
    description,
    owner,
    members: [],
  });

  // Mock Virtual Desktop Data
  const virtualDesktops: VirtualDesktop[] = [
    {
      id: "1",
      name: "VDI-WS-001",
      ipLocal: "192.168.1.101",
      ipPublic: "203.0.113.101",
      region: "yha_yoga",
      domainName: "example.mbf",
      domainOu: "MbfOU",
      domainAccountUsername: "user1",
      domainAccountPassword: "********",
      hasGPU: "YES",
      portLocal: "3389",
      portPublic: "3389",
      volumeType: "SSD",
      volumeSize: "100GB",
      idInstance: "i-1234567890abcdef0",
      user: createMockUser(
        "user1",
        "John",
        "Doe",
        "john.doe@example.com",
        "johndoe",
        "MALE",
        "30"
      ),
      project: createMockProject(
        "proj-001",
        "Project Alpha",
        "Development project",
        createMockUser(
          "user1",
          "John",
          "Doe",
          "john.doe@example.com",
          "johndoe",
          "MALE",
          "30"
        )
      ),
      gpu: "NVIDIA T4",
      ram: "16GB",
      cpu: "4 vCPU",
    },
    {
      id: "2",
      name: "VDI-WS-002",
      ipLocal: "192.168.1.102",
      ipPublic: "203.0.113.102",
      region: "yha_yoga",
      domainName: "example.mbf",
      domainOu: "MbfOU",
      domainAccountUsername: "user1",
      domainAccountPassword: "********",
      hasGPU: "NO",
      portLocal: "3389",
      portPublic: "3389",
      volumeType: "SSD",
      volumeSize: "80GB",
      idInstance: "i-1234567890abcdef1",
      user: createMockUser(
        "user2",
        "Jane",
        "Smith",
        "jane.smith@example.com",
        "janesmith",
        "FEMALE",
        "28"
      ),
      project: createMockProject(
        "proj-001",
        "Project Alpha",
        "Development project",
        createMockUser(
          "user1",
          "John",
          "Doe",
          "john.doe@example.com",
          "johndoe",
          "MALE",
          "30"
        )
      ),
      gpu: "None",
      ram: "8GB",
      cpu: "2 vCPU",
    },
    {
      id: "3",
      name: "VDI-WS-003",
      ipLocal: "192.168.1.103",
      ipPublic: "203.0.113.103",
      region: "yha_yoga",
      domainName: "example.mbf",
      domainOu: "MbfOU",
      domainAccountUsername: "user1",
      domainAccountPassword: "********",
      hasGPU: "YES",
      portLocal: "3389",
      portPublic: "3389",
      volumeType: "SSD",
      volumeSize: "200GB",
      idInstance: "i-1234567890abcdef2",
      user: createMockUser(
        "user3",
        "Bob",
        "Johnson",
        "bob.johnson@example.com",
        "bobjohnson",
        "MALE",
        "35"
      ),
      project: createMockProject(
        "proj-002",
        "Project Beta",
        "Testing project",
        createMockUser(
          "user2",
          "Jane",
          "Smith",
          "jane.smith@example.com",
          "janesmith",
          "FEMALE",
          "28"
        )
      ),
      gpu: "NVIDIA V100",
      ram: "32GB",
      cpu: "8 vCPU",
    },
    {
      id: "4",
      name: "VDI-WS-004",
      ipLocal: "192.168.1.104",
      ipPublic: "203.0.113.104",
      region: "yha_yoga",
      domainName: "example.mbf",
      domainOu: "MbfOU",
      domainAccountUsername: "user1",
      domainAccountPassword: "********",
      hasGPU: "NO",
      portLocal: "3389",
      portPublic: "3389",
      volumeType: "HDD",
      volumeSize: "60GB",
      idInstance: "i-1234567890abcdef3",
      user: createMockUser(
        "user4",
        "Alice",
        "Brown",
        "alice.brown@example.com",
        "alicebrown",
        "FEMALE",
        "26"
      ),
      project: createMockProject(
        "proj-003",
        "Project Gamma",
        "Production project",
        createMockUser(
          "user3",
          "Bob",
          "Johnson",
          "bob.johnson@example.com",
          "bobjohnson",
          "MALE",
          "35"
        )
      ),
      gpu: "None",
      ram: "4GB",
      cpu: "1 vCPU",
    },
    {
      id: "5",
      name: "VDI-WS-005",
      ipLocal: "192.168.1.105",
      ipPublic: "203.0.113.105",
      region: "yha_yoga",
      domainName: "example.mbf",
      domainOu: "MbfOU",
      domainAccountUsername: "user1",
      domainAccountPassword: "********",
      hasGPU: "YES",
      portLocal: "3389",
      portPublic: "3389",
      volumeType: "SSD",
      volumeSize: "150GB",
      idInstance: "i-1234567890abcdef4",
      user: createMockUser(
        "user5",
        "Charlie",
        "Wilson",
        "charlie.wilson@example.com",
        "charliewilson",
        "MALE",
        "32"
      ),
      project: createMockProject(
        "proj-003",
        "Project Gamma",
        "Production project",
        createMockUser(
          "user3",
          "Bob",
          "Johnson",
          "bob.johnson@example.com",
          "bobjohnson",
          "MALE",
          "35"
        )
      ),
      gpu: "NVIDIA T4",
      ram: "16GB",
      cpu: "4 vCPU",
    },
  ];

  // Mock Resource Usage Data
  const resourceUsage = {
    cpu: { current: 78, max: 100, trend: "increasing" },
    memory: { current: 65, max: 100, trend: "stable" },
    storage: { current: 45, max: 100, trend: "stable" },
    network: { current: 32, max: 100, trend: "decreasing" },
    gpu: { current: 89, max: 100, trend: "increasing" },
  };

  // Mock Active Sessions
  const activeSessions = [
    {
      id: "1",
      user: "John Doe",
      desktop: "VDI-WS-001",
      duration: "2h 15m",
      status: "active",
    },
    {
      id: "2",
      user: "Jane Smith",
      desktop: "VDI-WS-003",
      duration: "1h 45m",
      status: "active",
    },
    {
      id: "3",
      user: "Mike Johnson",
      desktop: "VDI-WS-005",
      duration: "3h 20m",
      status: "active",
    },
    {
      id: "4",
      user: "Sarah Wilson",
      desktop: "VDI-WS-002",
      duration: "45m",
      status: "idle",
    },
  ];

  // Mock System Alerts
  const systemAlerts = [
    {
      id: "1",
      level: "warning",
      message: "High GPU utilization on VDI-WS-003",
      time: "5 min ago",
    },
    {
      id: "2",
      level: "info",
      message: "New user session started on VDI-WS-001",
      time: "2 min ago",
    },
    {
      id: "3",
      level: "error",
      message: "Connection timeout on VDI-WS-004",
      time: "1 min ago",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "idle":
        return "bg-yellow-100 text-yellow-800";
      case "disconnected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAlertColor = (level: string) => {
    switch (level) {
      case "error":
        return "text-red-600 bg-red-50";
      case "warning":
        return "text-yellow-600 bg-yellow-50";
      case "info":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              VDI Cloud Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Monitor and manage your Virtual Desktop Infrastructure
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Desktop
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {vdiStats.map((stat) => (
            <Card
              key={stat.title}
              className="hover:shadow-lg transition-shadow"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}
                </div>
                <div className="flex items-center mt-1">
                  <TrendingUp
                    className={`h-3 w-3 mr-1 ${
                      stat.changeType === "positive"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  />
                  <span
                    className={`text-xs ${
                      stat.changeType === "positive"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {stat.change} from last hour
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="desktops">Virtual Desktops Admin</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Resource Usage Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Resource Usage Overview
                  </CardTitle>
                  <CardDescription>
                    Current system resource utilization
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>CPU Usage</span>
                      <span>{resourceUsage.cpu.current}%</span>
                    </div>
                    <Progress
                      value={resourceUsage.cpu.current}
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Memory Usage</span>
                      <span>{resourceUsage.memory.current}%</span>
                    </div>
                    <Progress
                      value={resourceUsage.memory.current}
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Storage Usage</span>
                      <span>{resourceUsage.storage.current}%</span>
                    </div>
                    <Progress
                      value={resourceUsage.storage.current}
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>GPU Usage</span>
                      <span>{resourceUsage.gpu.current}%</span>
                    </div>
                    <Progress
                      value={resourceUsage.gpu.current}
                      className="h-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Active Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Active Sessions
                  </CardTitle>
                  <CardDescription>Currently connected users</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activeSessions.map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600">
                              {session.user.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {session.user}
                            </p>
                            <p className="text-xs text-gray-500">
                              {session.desktop}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(session.status)}>
                            {session.status}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {session.duration}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Health & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2" />
                    System Health
                  </CardTitle>
                  <CardDescription>
                    Overall system status and performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        99.8%
                      </div>
                      <div className="text-sm text-green-700">Uptime</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        1.1s
                      </div>
                      <div className="text-sm text-blue-700">Avg Response</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        892
                      </div>
                      <div className="text-sm text-purple-700">
                        Active Sessions
                      </div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        3
                      </div>
                      <div className="text-sm text-orange-700">
                        Active Alerts
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    System Alerts
                  </CardTitle>
                  <CardDescription>
                    Recent system notifications and warnings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {systemAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-3 rounded-lg ${getAlertColor(
                          alert.level
                        )}`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{alert.message}</p>
                          <span className="text-xs opacity-75">
                            {alert.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Virtual Desktops Admin Tab */}
          <TabsContent value="desktops" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Monitor className="h-5 w-5 mr-2" />
                  Virtual Desktop Instances
                </CardTitle>
                <CardDescription>
                  Manage and monitor all virtual desktop instances
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {virtualDesktops.map((desktop) => (
                    <div
                      key={desktop.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Monitor className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">
                              {desktop.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {desktop.ipLocal}:{desktop.portLocal}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {desktop.cpu}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {desktop.ram}
                              </Badge>
                              {desktop.hasGPU === "YES" && (
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-purple-50 text-purple-700 border-purple-200"
                                >
                                  {desktop.gpu}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="outline">
                            <Settings className="h-4 w-4 mr-1" />
                            Configure
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* CPU Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Cpu className="h-5 w-5 mr-2" />
                    CPU Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">
                      {resourceUsage.cpu.current}%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Current utilization
                    </p>
                    <Progress
                      value={resourceUsage.cpu.current}
                      className="mt-4"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Memory Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MemoryStick className="h-5 w-5 mr-2" />
                    Memory Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {resourceUsage.memory.current}%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Current utilization
                    </p>
                    <Progress
                      value={resourceUsage.memory.current}
                      className="mt-4"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Storage Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <HardDrive className="h-5 w-5 mr-2" />
                    Storage Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {resourceUsage.storage.current}%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Current utilization
                    </p>
                    <Progress
                      value={resourceUsage.storage.current}
                      className="mt-4"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Network Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Network className="h-5 w-5 mr-2" />
                    Network Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">
                      {resourceUsage.network.current}%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Current utilization
                    </p>
                    <Progress
                      value={resourceUsage.network.current}
                      className="mt-4"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* GPU Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="h-5 w-5 mr-2" />
                    GPU Usage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-600">
                      {resourceUsage.gpu.current}%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Current utilization
                    </p>
                    <Progress
                      value={resourceUsage.gpu.current}
                      className="mt-4"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* System Load */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    System Load
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-indigo-600">
                      78%
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Current load</p>
                    <Progress value={78} className="mt-4" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Monitoring Tab */}
          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Performance Metrics
                  </CardTitle>
                  <CardDescription>
                    Real-time performance indicators
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Response Time
                      </span>
                      <span className="text-sm font-medium">1.1s</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Throughput</span>
                      <span className="text-sm font-medium">2.4 GB/s</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Error Rate</span>
                      <span className="text-sm font-medium">0.02%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Availability
                      </span>
                      <span className="text-sm font-medium">99.98%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Network Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Globe className="h-5 w-5 mr-2" />
                    Network Status
                  </CardTitle>
                  <CardDescription>
                    Network connectivity and performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Bandwidth</span>
                      <span className="text-sm font-medium">85%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Latency</span>
                      <span className="text-sm font-medium">12ms</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Packet Loss</span>
                      <span className="text-sm font-medium">0.01%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Connections</span>
                      <span className="text-sm font-medium">1,247</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity Log */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Recent Activity Log
                </CardTitle>
                <CardDescription>
                  System events and user activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">
                      User John Doe connected to VDI-WS-001
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">
                      2 min ago
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">
                      New virtual desktop VDI-WS-006 created
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">
                      5 min ago
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">
                      High memory usage detected on VDI-WS-003
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">
                      8 min ago
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">
                      System backup completed successfully
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">
                      15 min ago
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
