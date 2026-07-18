import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import PromptInput from "@/components/PromptInput";
import ExecutionTimeline, { ExecutionStep } from "@/components/ExecutionTimeline";
import ExecutionLogs, { LogEntry } from "@/components/ExecutionLogs";
import TaskResult, { TaskResultData } from "@/components/TaskResult";
import RightPanel from "@/components/RightPanel";
import EmptyState from "@/components/EmptyState";
import { useIsMobile } from "@/components/ResponsiveLayout";

type AppState = "idle" | "executing" | "complete";

interface ExecutionState {
  prompt: string;
  steps: ExecutionStep[];
  logs: LogEntry[];
  result?: TaskResultData;
  currentStep: number;
  executionTime: number;
}

export default function Home() {
  const isMobile = useIsMobile();
  const [appState, setAppState] = useState<AppState>("idle");
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [rightPanelOpen, setRightPanelOpen] = useState(!isMobile);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [execution, setExecution] = useState<ExecutionState>({
    prompt: "",
    steps: [],
    logs: [],
    currentStep: 0,
    executionTime: 0,
  });

  // Close sidebar on mobile when state changes
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [appState, isMobile]);

  // Simulate execution when state changes to executing
  useEffect(() => {
    if (appState !== "executing") return;

    const executionSteps: ExecutionStep[] = [
      { id: "1", label: "Understanding your request", status: "pending" },
      { id: "2", label: "Creating execution plan", status: "pending" },
      { id: "3", label: "Selecting tools", status: "pending" },
      { id: "4", label: "Reading file system", status: "pending" },
      { id: "5", label: "Creating folders", status: "pending" },
      { id: "6", label: "Moving files", status: "pending" },
      { id: "7", label: "Verifying task", status: "pending" },
      { id: "8", label: "Finished", status: "pending" },
    ];

    const mockLogs: LogEntry[] = [
      {
        id: "1",
        timestamp: "10:30:01",
        message: "Scanning Downloads folder...",
      },
      { id: "2", timestamp: "10:30:02", message: "Found 248 files.", type: "info" },
      {
        id: "3",
        timestamp: "10:30:04",
        message: "Created Images folder.",
        type: "success",
      },
      {
        id: "4",
        timestamp: "10:30:06",
        message: "Moved 92 images.",
        type: "success",
      },
    ];

    setExecution((prev) => ({
      ...prev,
      steps: executionSteps,
      logs: mockLogs,
    }));

    let currentStepIdx = 0;
    let logIdx = mockLogs.length;

    const stepInterval = setInterval(() => {
      setExecution((prev) => {
        const newSteps = [...prev.steps];

        // Complete previous step
        if (currentStepIdx > 0) {
          newSteps[currentStepIdx - 1].status = "complete";
          newSteps[currentStepIdx - 1].timestamp = new Date().toLocaleTimeString();
        }

        // Start current step
        if (currentStepIdx < newSteps.length) {
          newSteps[currentStepIdx].status = "executing";
        }

        // Add random logs
        const newLogs = [...prev.logs];
        if (Math.random() > 0.5 && logIdx < 20) {
          const logMessages = [
            "Processing file...",
            "Analyzing structure...",
            "Executing operation...",
            "Updating metadata...",
            "Verifying integrity...",
          ];
          newLogs.push({
            id: `log-${logIdx}`,
            timestamp: new Date().toLocaleTimeString(),
            message: logMessages[Math.floor(Math.random() * logMessages.length)],
            type: ["info", "success", "warning"][Math.floor(Math.random() * 3)] as any,
          });
          logIdx++;
        }

        return {
          ...prev,
          steps: newSteps,
          logs: newLogs,
          currentStep: currentStepIdx,
          executionTime: prev.executionTime + 0.5,
        };
      });

      currentStepIdx++;

      if (currentStepIdx > executionSteps.length) {
        clearInterval(stepInterval);

        // Simulate completion
        setTimeout(() => {
          setExecution((prev) => {
            const finalSteps = [...prev.steps];
            if (finalSteps.length > 0) {
              finalSteps[finalSteps.length - 1].status = "complete";
              finalSteps[finalSteps.length - 1].timestamp = new Date().toLocaleTimeString();
            }
            return prev;
          });

          const mockResult: TaskResultData = {
            success: true,
            summary: "Successfully organized your Downloads folder",
            details: {
              filesProcessed: 248,
              filesMoved: 92,
              foldersCreated: 3,
              filesRenamed: 15,
              elapsedTime: "2.34s",
            },
          };

          setExecution((prev) => ({
            ...prev,
            result: mockResult,
          }));

          setAppState("complete");
        }, 1000);
      }
    }, 1500);

    return () => clearInterval(stepInterval);
  }, [appState]);

  const handleExecute = (prompt: string) => {
    setExecution({
      prompt,
      steps: [],
      logs: [],
      currentStep: 0,
      executionTime: 0,
    });
    setAppState("executing");
    setLogsExpanded(false);
  };

  const handleNewTask = () => {
    setAppState("idle");
    setExecution({
      prompt: "",
      steps: [],
      logs: [],
      currentStep: 0,
      executionTime: 0,
    });
    setLogsExpanded(false);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      {!isMobile && (
        <Sidebar onNewTask={handleNewTask} isOpen={sidebarOpen} />
      )}
      {isMobile && (
        <Sidebar
          onNewTask={handleNewTask}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header
          agentName="AgentOS"
          status={appState === "idle" ? "idle" : appState === "executing" ? "executing" : "complete"}
          connectedTools={12}
          onMenuClick={toggleSidebar}
        />

        {/* Main Area */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {appState === "idle" && (
                  <PromptInput
                    key="prompt"
                    onExecute={handleExecute}
                    isExecuting={false}
                  />
                )}

                {appState === "executing" && (
                  <motion.div
                    key="executing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1 flex flex-col px-4 md:px-8 py-12"
                  >
                    <div className="max-w-2xl mx-auto w-full">
                      {/* Execution Header */}
                      <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mb-8"
                      >
                        <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2">
                          Executing Task
                        </h3>
                        <p className="text-sm md:text-base text-muted-foreground line-clamp-2">
                          {execution.prompt}
                        </p>
                      </motion.div>

                      {/* Timeline */}
                      <div className="bg-card border border-border rounded-lg p-4 md:p-6 mb-6">
                        <ExecutionTimeline
                          steps={execution.steps}
                          currentStep={execution.currentStep}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {appState === "complete" && execution.result && (
                  <TaskResult
                    key="result"
                    result={execution.result}
                    onNewTask={handleNewTask}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Logs Panel */}
            {(appState === "executing" || appState === "complete") && (
              <ExecutionLogs
                logs={execution.logs}
                isExpanded={logsExpanded}
                onToggle={() => setLogsExpanded(!logsExpanded)}
              />
            )}
          </div>

          {/* Right Panel - Desktop Only */}
          {!isMobile && appState !== "idle" && (
            <RightPanel
              isOpen={rightPanelOpen}
              onClose={() => setRightPanelOpen(false)}
              isExecuting={appState === "executing"}
            />
          )}
        </div>
      </div>
    </div>
  );
}
