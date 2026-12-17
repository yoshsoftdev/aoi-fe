import { useEffect, useMemo, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Button, buttonClass } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Stepper } from "@/components/stepper";
import { ConnectionStep } from "@/components/steps/connection-step";
import { TestStep } from "@/components/steps/test-step";
import { DataMappingStep } from "@/components/steps/data-mapping-step";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { AlarmList } from "@/components/alarm/alarm-list";
import { WriteLogList } from "@/components/write-log/write-log-list";
import { LogsPanel } from "@/components/tester/logs-panel";
import { WriteControlView } from "@/components/write/write-control-view";
import { WriteControlViewStepper } from "@/components/write/write-control-stepper";
import { WorkflowView } from "@/components/workflow/workflow-view";
import { SetPointView } from "@/components/set-point/set-point-view";
import ReadWriteParameterForm from "@/pages/Parameters/ReadWriteParameterForm";
import { ImcPage } from "./components/imc/imc-page";
import { HTTPParameterRead } from "@/pages/HTTP/HTTPParameterRead";
import { TrendView } from "@/components/trend/trend-view";
import {
  LayoutDashboard,
  TestTube2,
  PenTool,
  Menu,
  X,
  Workflow,
  Lock,
  Unlock,
  LogOut,
  FileText,
  ArrowLeftRight,
  Globe,
  LineChart,
  SlidersHorizontal,
} from "lucide-react";
import type {
  Connection,
  LogEntry,
  RawDataField,
  SavedDashboardData,
  MappedValue,
  DashboardData,
} from "@/types";
import { cn } from "@/lib/utils";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ToastProvider, useToast } from "@/contexts/ToastContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ToastContainer } from "@/components/ui/toast";
import { AdminLoginDialog } from "@/components/auth/AdminLoginDialog";

const queryClient = new QueryClient();

type View =
  | "dashboard"
  | "imc"
  | "trend"
  | "tester"
  | "write"
  | "workflow"
  | "set-point"
  | "write-log"
  | "read-write"
  | "http-parameter-read";

// Sidebar entries; null = separator. adminOnly items are hidden for non-admins.
// Single source for sidebar labels and the header title/description (UI_CONTRACT §3.2).
type NavItem = { view: View; label: string; description: string; icon: typeof LayoutDashboard; adminOnly?: boolean };
const NAV_ITEMS: (NavItem | null)[] = [
  { view: "dashboard", label: "Dashboard", description: "Pantau nilai data yang telah dipetakan", icon: LayoutDashboard },
  { view: "imc", label: "IMC", description: "Immersion Control System", icon: LayoutDashboard },
  null,
  { view: "tester", label: "Read Parameter", description: "Uji koneksi → baca data → petakan parameter", icon: TestTube2, adminOnly: true },
  { view: "write", label: "Write / Control", description: "Tulis nilai ke perangkat Modbus", icon: PenTool, adminOnly: true },
  { view: "read-write", label: "Read/Write Parameter", description: "Buat parameter yang bisa membaca dan menulis", icon: ArrowLeftRight, adminOnly: true },
  { view: "http-parameter-read", label: "HTTP Parameter Read", description: "Buat parameter baca dari endpoint HTTP GET", icon: Globe, adminOnly: true },
  null,
  { view: "set-point", label: "Set-Point", description: "Nilai state yang bisa diubah dari UI untuk input workflow / bypass", icon: SlidersHorizontal, adminOnly: true },
  { view: "trend", label: "Trend", description: "Trend data per menit, per jam, dan per hari", icon: LineChart, adminOnly: true },
  { view: "workflow", label: "Workflow", description: "Aturan otomasi: JIKA kondisi MAKA aksi", icon: Workflow, adminOnly: true },
  { view: "write-log", label: "Write Log", description: "Riwayat semua write action ke parameter", icon: FileText, adminOnly: true },
];

const isDesktop = () => typeof window === "undefined" || window.matchMedia("(min-width: 1024px)").matches;

function AppContent() {
  const { toasts, removeToast, showToast } = useToast();
  const { isAdmin, logout } = useAuth();
  const [currentView, setCurrentView] = useState<
    | "dashboard"
    | "imc"
    | "trend"
    | "tester"
    | "write"
    | "workflow"
    | "set-point"
    | "write-log"
    | "read-write"
    | "http-parameter-read"
  >("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(isDesktop);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const isImcView = currentView === "imc";
  const currentNav = NAV_ITEMS.find((item) => item?.view === currentView);
  const [isWorkflowBuilderOpen, setIsWorkflowBuilderOpen] = useState(false);
  const [startNewWorkflow, setStartNewWorkflow] = useState(false);

  useEffect(() => {
    const parsePathToView = (pathname: string) => {
      const cleaned = pathname.replace(/\/+$/, "");
      if (cleaned === "" || cleaned === "/") return "dashboard";
      if (
        cleaned === "/dashboard" ||
        cleaned === "/imc" ||
        cleaned === "/trend" ||
        cleaned === "/tester" ||
        cleaned === "/write" ||
        cleaned === "/workflow" ||
        cleaned === "/set-point" ||
        cleaned === "/write-log" ||
        cleaned === "/read-write" ||
        cleaned === "/http-parameter-read"
      ) {
        return cleaned.slice(1);
      }
      return "dashboard";
    };

    const applyPath = () => {
      if (window.location.pathname === "/") {
        window.history.replaceState({}, "", "/dashboard");
      }
      const nextView = parsePathToView(window.location.pathname) as any;
      setCurrentView(nextView);
    };

    applyPath();
    window.addEventListener("popstate", applyPath);
    return () => window.removeEventListener("popstate", applyPath);
  }, []);


  // TODO: Add new "trend" view and route to visualize per-minute, per-hour, and per-day data
  // using the Trans-Data HTTP API documented in `bahan/trend.md`.

  useEffect(() => {
    if (isWorkflowBuilderOpen) {
      setIsSidebarOpen(false);
    } else if (currentView === "workflow" && !isWorkflowBuilderOpen) {
      // Reopen sidebar when exiting workflow builder
      setIsSidebarOpen(true);
    }
  }, [isWorkflowBuilderOpen, currentView]);

  // Tester state
  const [currentStep, setCurrentStep] = useState(0);
  // New step starts at the top, not where the previous step's scroll left off.
  useEffect(() => {
    document.querySelector("#main-content main")?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, [currentStep]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [activeConnection, setActiveConnection] = useState<Connection | null>(
    null,
  );
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rawData, setRawData] = useState<RawDataField[]>([]);
  const [savedDashboardData, setSavedDashboardData] = useState<
    SavedDashboardData[]
  >([]);
  // Store test configuration from TestStep for use in DataMappingStep
  const [testConfig, setTestConfig] = useState<{
    slaveId?: number;
    functionCode?: number;
    registerAddress?: number;
    quantity?: number;
    dataType?: string;
    byteOrder?: string;
    oid?: string;
  } | null>(null);

  // Write Control state
  const [writeStep, setWriteStep] = useState(0);
  const [writeActiveConnection, setWriteActiveConnection] =
    useState<Connection | null>(null);

  // Live data from backend via WebSocket
  // Enable alarm popups only from this global WebSocket instance
  const { data: wsData } = useWebSocket({ enableAlarms: true });

  // Convert Map to Array for dependency tracking (ensures re-render when Map contents change)
  const wsDataArray = useMemo(() => Array.from(wsData.values()), [wsData]);

  const liveDashboardData: SavedDashboardData[] = useMemo(() => {
    // Group WebSocket data by device_nama (or "All Devices" if empty)
    const groupedByDevice = new Map<string, DashboardData[]>();

    wsDataArray.forEach((d) => {
      const deviceName = d.device_nama || "All Devices";
      if (!groupedByDevice.has(deviceName)) {
        groupedByDevice.set(deviceName, []);
      }
      groupedByDevice.get(deviceName)!.push(d);
    });

    // Convert grouped data to SavedDashboardData format
    const items: SavedDashboardData[] = [];
    groupedByDevice.forEach((deviceParams, deviceName) => {
      // Sort parameters by parameter name (alphabetically) for fixed, consistent ordering
      // This ensures parameters don't change position when WebSocket updates arrive
      const sortedParams = [...deviceParams].sort((a, b) =>
        (a.parameter_nama || "").localeCompare(b.parameter_nama || ""),
      );

      // Get latest timestamp for savedAt (from any parameter, not necessarily first)
      const latestTimestamp =
        sortedParams.length > 0
          ? new Date(
              Math.max(
                ...sortedParams.map((p) => new Date(p.timestamp).getTime()),
              ),
            )
          : new Date();

      // Create mappedValues from all parameters, maintaining alphabetical order
      const mappedValues = sortedParams.map((d) => ({
        id: `param_${d.parameter_id}_${d.parameter_nama}`, // Use parameter_id for stable ID
        parameterId: d.parameter_id, // Include parameter ID for edit/delete operations
        outputName: d.parameter_nama || `Parameter ${d.parameter_id}`, // Fallback if name is missing
        rawValues: [],
        mappedValue:
          typeof d.value === "number" ? d.value : Number(d.value ?? 0),
        formula: "",
        timestamp: new Date(d.timestamp),
        status: (d.status === 'offline' || d.status === 'error') ? d.status : 'online' as 'online' | 'offline' | 'error', // Preserve status from WebSocket
      }));

      items.push({
        id: deviceName,
        connectionId: deviceName,
        connectionName: deviceName,
        mappedValues,
        savedAt: latestTimestamp,
      });
    });

    // Sort by device name for consistent ordering
    items.sort((a, b) => a.connectionName.localeCompare(b.connectionName));

    return items;
  }, [wsDataArray]);

  const addLog = (
    message: string,
    type: "info" | "error" | "success" | "warning" = "info",
    connectionId?: string,
    slaveId?: number,
  ) => {
    setLogs((prev) => [
      {
        id: Date.now().toString() + Math.random(),
        timestamp: new Date(),
        message,
        type,
        connectionId,
        slaveId,
      },
      ...prev,
    ]);
  };

  const handleRawDataReceived = (
    data: RawDataField[],
    config?: {
      slaveId?: number;
      functionCode?: number;
      registerAddress?: number;
      quantity?: number;
      dataType?: string;
      byteOrder?: string;
      oid?: string;
    },
  ) => {
    setRawData(data);
    setTestConfig(config || null);
    addLog(`Received ${data.length} raw data fields for mapping`, "info");
  };

  const handleSaveDashboard = async (mappedValues: MappedValue[]) => {
    if (!activeConnection) return;

    // This will be handled by DataMappingStep calling backend API
    // For now, keep local state update for immediate UI feedback
    const newData: SavedDashboardData = {
      id: Date.now().toString(),
      connectionId: activeConnection.id,
      connectionName: activeConnection.name,
      mappedValues,
      savedAt: new Date(),
    };
    setSavedDashboardData((prev) => [newData, ...prev]);
  };

  // Force refresh WebSocket data when switching to dashboard
  const handleViewChange = (
    view:
      | "dashboard"
      | "imc"
      | "trend"
      | "tester"
      | "write"
      | "workflow"
      | "set-point"
      | "write-log"
      | "read-write"
      | "http-parameter-read",
  ) => {
    // Only allow tester/write/workflow/write-log views if admin
    if (
      (view === "tester" ||
        view === "write" ||
        view === "workflow" ||
        view === "set-point" ||
        view === "write-log") &&
      !isAdmin
    ) {
      return; // Don't allow switching to admin-only views
    }
    setCurrentView(view);
    setStartNewWorkflow(false);

    if (typeof window !== "undefined") {
      // "/" redirects to /imc, so dashboard needs its own path
      const nextPath = `/${view}`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }

    if (!isDesktop()) setIsSidebarOpen(false);

    // If switching to dashboard, give WebSocket a moment to update
    if (view === "dashboard") {
      // Small delay to allow WebSocket to receive latest data
      setTimeout(() => {
        // Force re-render by updating a dummy state if needed
        // The useWebSocket hook will automatically update when new data arrives
      }, 500);
    }
    // Reset write step when switching to write view
    if (view === "write") {
      setWriteStep(0);
    }
  };

  const resetTesterState = () => {
    setCurrentStep(0);
    setActiveConnection(null);
    setRawData([]);
    setTestConfig(null);
    setLogs([]);
    // Keep connections list, but reset active connection
  };

  const canProceedToStep2 = activeConnection?.status === "connected";
  const canProceedToStep3 = rawData.length > 0;

  const steps = [
    {
      title: "Pengaturan Koneksi",
      description: "Konfigurasi transport layer",
      disabled: false,
    },
    {
      title: "Uji Read/Write",
      description: "Uji operasi",
      disabled: !canProceedToStep2,
    },
    {
      title: "Pemetaan Data",
      description: "Transformasi data mentah",
      disabled: !canProceedToStep3,
    },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Lewati ke konten
      </a>
      <div
        className={cn(
          "min-h-screen flex",
          isImcView
            ? "imc-theme bg-background text-foreground"
            : "bg-background",
        )}
      >
        {!isWorkflowBuilderOpen && (
          <>
          {isSidebarOpen && (
            <div
              className="fixed inset-0 z-30 bg-black/50 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
              aria-hidden="true"
            />
          )}
          <aside
            id="app-sidebar"
            aria-label="Menu utama"
            className={cn(
              "fixed inset-y-0 left-0 z-40 w-64 shrink-0 overflow-y-auto border-r border-border bg-card transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto",
              isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:hidden",
            )}
          >
            <div className="p-4 space-y-2">
              <div className="mb-6 px-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    AOI
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Immersion Control System
                  </p>
                </div>
              </div>

              <nav aria-label="Navigasi" className="space-y-2">
                {NAV_ITEMS.filter((item) => !item?.adminOnly || isAdmin)
                  // drop separators left dangling once admin items are hidden
                  .filter((item, i, arr) => item || (arr[i - 1] && arr.slice(i + 1).some(Boolean)))
                  .map((item, i) => {
                  if (!item) return <Separator key={`sep-${i}`} className="my-2" />;
                  const Icon = item.icon;
                  const active = currentView === item.view;
                  return (
                    <a
                      key={item.view}
                      href={`/${item.view}`}
                      aria-current={active ? "page" : undefined}
                      className={buttonClass({ variant: active ? "default" : "ghost", className: "w-full justify-start" })}
                      onClick={(e) => {
                        // let the browser handle new-tab / new-window clicks
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        handleViewChange(item.view);
                      }}
                    >
                      <Icon className="h-4 w-4 mr-2" aria-hidden="true" />
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>
          </>
        )}

        <div className="flex-1 flex flex-col min-w-0">
          {!isWorkflowBuilderOpen && (
            <header className="border-b border-border bg-card sticky top-0 z-10">
              <div className="flex h-16 items-center gap-3 px-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  aria-label={isSidebarOpen ? "Tutup menu" : "Buka menu"}
                  aria-expanded={isSidebarOpen}
                  aria-controls="app-sidebar"
                  className="h-10 w-10"
                >
                  {isSidebarOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </Button>
                <div className="flex-1 min-w-0">
                  <h1 className="text-lg font-semibold text-foreground truncate">
                    {currentNav?.label}
                  </h1>
                  <p className="text-xs text-muted-foreground truncate">
                    {currentNav?.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <>
                      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary/10 text-primary text-sm">
                        <Unlock className="h-4 w-4" />
                        <span>Mode Admin</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={logout}
                        className="gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Keluar</span>
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLoginDialogOpen(true)}
                      className="gap-2"
                    >
                      <Lock className="h-4 w-4" />
                      <span>Mode Admin</span>
                    </Button>
                  )}
                </div>
              </div>
              {currentView === "tester" && (
                <div className="border-t border-border px-6 py-4 overflow-x-auto">
                  <Stepper
                    steps={steps}
                    currentStep={currentStep}
                    onStepClick={setCurrentStep}
                  />
                </div>
              )}
              {currentView === "write" && (
                <div className="border-t border-border px-6 py-4 overflow-x-auto">
                  <WriteControlViewStepper
                    currentStep={writeStep}
                    onStepClick={setWriteStep}
                    canProceedToStep2={
                      writeActiveConnection?.status === "connected"
                    }
                  />
                </div>
              )}
            </header>
          )}


          <div
            id="main-content"
            tabIndex={-1}
            className={cn(
              "flex flex-1 flex-col lg:flex-row min-h-0 focus:outline-none h-[calc(100vh-4rem)]",
            )}
          >
            {currentView === "write" && isAdmin ? (
              <WriteControlView
                currentStep={writeStep}
                setCurrentStep={setWriteStep}
                onStepChange={(step) => {
                  setWriteStep(step);
                  // Reset dependent states when step changes
                  if (step === 0) {
                    setWriteActiveConnection(null);
                  }
                }}
                onConnectionChange={(connection) => {
                  setWriteActiveConnection(connection);
                }}
              />
            ) : currentView === "workflow" && isAdmin ? (
              <main className="flex-1 overflow-hidden">
                <div className="h-full w-full">
                  <WorkflowView
                    onBuilderOpenChange={setIsWorkflowBuilderOpen}
                    startInBuilder={startNewWorkflow}
                  />
                </div>
              </main>
            ) : currentView === "set-point" && isAdmin ? (
              <main className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <SetPointView />
                </div>
              </main>
            ) : currentView === "trend" ? (
              <main className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <TrendView />
                </div>
              </main>
            ) : currentView === "read-write" && isAdmin ? (
              <main className="flex-1 overflow-y-auto">
                <ReadWriteParameterForm
                  onCancel={() => handleViewChange("dashboard")}
                  onSuccess={() => {
                    handleViewChange("dashboard");
                  }}
                />
              </main>
            ) : currentView === "http-parameter-read" && isAdmin ? (
              <main className="flex-1 overflow-y-auto">
                <HTTPParameterRead />
              </main>
            ) : !isAdmin &&
              (currentView === "tester" ||
                currentView === "write" ||
                currentView === "workflow" ||
                currentView === "set-point" ||
                currentView === "write-log" ||
                currentView === "read-write" ||
                currentView === "http-parameter-read") ? (
              <main className="flex-1 overflow-y-auto">
                <div className="p-6">
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <h2 className="text-2xl font-bold mb-2">
                      Mode Admin Diperlukan
                    </h2>
                    <p className="text-muted-foreground mb-4">
                      Silakan aktifkan Mode Admin untuk mengakses fitur ini.
                    </p>
                    <Button onClick={() => handleViewChange("dashboard")}>
                      Kembali ke Dashboard
                    </Button>
                  </div>
                </div>
              </main>
            ) : (
              <>
                <main className="flex-1 overflow-y-auto">
                  <div
                    className={cn(
                      currentView === "imc" ? "p-0 h-full w-full" : "p-6",
                    )}
                  >
                    {currentView === "dashboard" ? (
                      <div className="space-y-6">
                        <AlarmList />
                        <DashboardView
                          savedData={
                            liveDashboardData.length > 0
                              ? liveDashboardData
                              : savedDashboardData
                          }
                          onParameterUpdate={({ id, nama }) => {
                            // Sinkronkan nama parameter di savedDashboardData
                            setSavedDashboardData((prev) =>
                              prev.map((group) => ({
                                ...group,
                                mappedValues: group.mappedValues.map((mv) =>
                                  mv.parameterId === id
                                    ? { ...mv, outputName: nama }
                                    : mv,
                                ),
                              })),
                            );
                          }}
                        />
                      </div>
                    ) : currentView === "imc" ? (
                      <div className="imc-theme h-full w-full bg-background text-foreground">
                        <ImcPage />
                      </div>
                    ) : currentView === "write-log" && isAdmin ? (
                      <div className="space-y-6">
                        <WriteLogList />
                      </div>
                    ) : (
                      <>
                        {currentStep === 0 && (
                          <ConnectionStep
                            connections={connections}
                            setConnections={setConnections}
                            activeConnection={activeConnection}
                            setActiveConnection={setActiveConnection}
                            addLog={addLog}
                            onProceed={() => setCurrentStep(1)}
                          />
                        )}
                        {currentStep === 1 && (
                          <TestStep
                            activeConnection={activeConnection!}
                            addLog={addLog}
                            onRawDataReceived={handleRawDataReceived}
                            onNext={() => setCurrentStep(2)}
                          />
                        )}
                        {currentStep === 2 && (
                          <DataMappingStep
                            rawData={rawData}
                            addLog={addLog}
                            onSave={handleSaveDashboard}
                            activeConnection={activeConnection!}
                            testConfig={testConfig}
                            onSaveSuccess={(savedCount) => {
                              resetTesterState();
                              handleViewChange("dashboard");
                              showToast({
                                type: "success",
                                title: "Parameter tersimpan",
                                message: `${savedCount} parameter sudah tampil di Dashboard dan siap dipakai di Workflow.`,
                                duration: 10000,
                                action: {
                                  label: "Buat Workflow",
                                  onClick: () => {
                                    handleViewChange("workflow");
                                    setStartNewWorkflow(true);
                                  },
                                },
                              });
                            }}
                          />
                        )}
                      </>
                    )}
                  </div>
                </main>

                {currentView === "tester" && (
                  <aside aria-label="Log aktivitas" className="w-full lg:w-96 shrink-0 border-t lg:border-t-0 lg:border-l border-border bg-card overflow-y-auto">
                    <LogsPanel logs={logs} onClear={() => setLogs([])} />
                  </aside>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <AdminLoginDialog
        open={loginDialogOpen}
        onOpenChange={setLoginDialogOpen}
      />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
