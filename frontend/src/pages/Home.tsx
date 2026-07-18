import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import PromptInput from "@/components/PromptInput";
import ExecutionTimeline, {
  ExecutionStep,
} from "@/components/ExecutionTimeline";
import ExecutionLogs, { LogEntry } from "@/components/ExecutionLogs";
import TaskResult, { TaskResultData } from "@/components/TaskResult";
import RightPanel from "@/components/RightPanel";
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

interface AgentExecutionPlanItem {
  id: number;
  tool: string;
  action: string;
  parameters: Record<string, unknown>;
  status: string;
}

interface AgentExecutionResponse {
  success: boolean;
  message: string;
  prompt: string;
  timestamp: string;
  plan: AgentExecutionPlanItem[];
  execution: {
    success: boolean;
    completedSteps: string[];
  };
}

const formatTimestamp = (value?: string): string => {
  if (!value) {
    return new Date().toLocaleString();
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString();
};

const formatDuration = (startTime: number): string => {
  const durationMs = Date.now() - startTime;
  if (durationMs < 1000) {
    return `${durationMs}ms`;
  }

  return `${(durationMs / 1000).toFixed(2)}s`;
};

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

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [appState, isMobile]);

  const handleExecute = async (prompt: string) => {
    const startTime = Date.now();
    const requestTimestamp = formatTimestamp();

    setExecution({
      prompt,
      steps: [],
      logs: [
        {
          id: "request-start",
          timestamp: requestTimestamp,
          message: `Submitting request: ${prompt}`,
          type: "info",
        },
      ],
      currentStep: 0,
      executionTime: 0,
    });
    setAppState("executing");
    setLogsExpanded(false);

    try {
      const response = await fetch("http://localhost:5000/api/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = (await response.json()) as AgentExecutionResponse;

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Request failed with status ${response.status}`
        );
      }

      const planSteps: ExecutionStep[] = (data.plan ?? []).map(
        (item, index) => ({
          id: String(item.id ?? index + 1),
          label: `${item.tool}: ${item.action}`,
          status:
            item.status === "completed"
              ? "complete"
              : item.status === "executing"
                ? "executing"
                : "pending",
        })
      );

      const completedSteps = data.execution?.completedSteps ?? [];
      const planLogs: LogEntry[] = (data.plan ?? []).map((item, index) => ({
        id: `plan-${item.id ?? index + 1}`,
        timestamp: formatTimestamp(data.timestamp),
        message: `${item.tool}: ${item.action}`,
        type: item.status === "completed" ? "success" : "info",
      }));

      const successLogs: LogEntry[] = [
        {
          id: "execution-success",
          timestamp: formatTimestamp(data.timestamp),
          message: `Execution success: ${data.execution?.success ?? false}`,
          type: "success",
        },
        {
          id: "execution-message",
          timestamp: formatTimestamp(data.timestamp),
          message: data.message || "Task completed successfully.",
          type: "success",
        },
        {
          id: "execution-steps",
          timestamp: formatTimestamp(data.timestamp),
          message: `Completed steps: ${completedSteps.join(", ") || "none"}`,
          type: "info",
        },
        {
          id: "execution-timestamp",
          timestamp: formatTimestamp(data.timestamp),
          message: `Timestamp: ${formatTimestamp(data.timestamp)}`,
          type: "info",
        },
      ];

      setExecution({
        prompt: data.prompt || prompt,
        steps: planSteps,
        logs: [...planLogs, ...successLogs],
        result: {
          success: data.execution?.success ?? false,
          summary: data.message || "Task completed successfully.",
          details: {
            elapsedTime: formatDuration(startTime),
          },
        },
        currentStep: planSteps.length > 0 ? planSteps.length - 1 : 0,
        executionTime: Date.now() - startTime,
      });
      setAppState("complete");
      setLogsExpanded(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      setExecution(prev => ({
        ...prev,
        logs: [
          ...prev.logs,
          {
            id: "execution-error",
            timestamp: formatTimestamp(),
            message: `Execution failed: ${errorMessage}`,
            type: "error",
          },
        ],
        result: {
          success: false,
          summary: "Execution failed",
          details: {
            elapsedTime: formatDuration(startTime),
          },
        },
        currentStep: 0,
        executionTime: Date.now() - startTime,
      }));
      setAppState("idle");
      setLogsExpanded(true);
    }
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

  const shouldShowLogs = appState !== "idle" || execution.logs.length > 0;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {!isMobile && <Sidebar onNewTask={handleNewTask} isOpen={sidebarOpen} />}
      {isMobile && (
        <Sidebar
          onNewTask={handleNewTask}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          agentName="AgentOS"
          status={
            appState === "idle"
              ? "idle"
              : appState === "executing"
                ? "executing"
                : "complete"
          }
          connectedTools={12}
          onMenuClick={toggleSidebar}
        />

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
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

            {shouldShowLogs && (
              <ExecutionLogs
                logs={execution.logs}
                isExpanded={logsExpanded}
                onToggle={() => setLogsExpanded(!logsExpanded)}
              />
            )}
          </div>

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
