import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar, { HistoryItem } from "@/components/Sidebar";
import Header from "@/components/Header";
import PromptInput from "@/components/PromptInput";
import ExecutionTimeline, {
  ExecutionStep,
} from "@/components/ExecutionTimeline";
import ExecutionLogs, { LogEntry } from "@/components/ExecutionLogs";
import TaskResult, {
  TaskResultData,
  ToolStepResult,
} from "@/components/TaskResult";
import RightPanel, { MetricsData } from "@/components/RightPanel";
import { useIsMobile } from "@/components/ResponsiveLayout";

type AppState = "idle" | "executing" | "complete";

interface ExecutionState {
  prompt: string;
  steps: ExecutionStep[];
  logs: LogEntry[];
  result?: TaskResultData;
  currentStep: number;
  executionTime: number;
  metrics: MetricsData;
}

interface AgentExecutionPlanItem {
  id: number;
  tool: string;
  action: string;
  parameters: Record<string, unknown>;
  status: string;
}

interface AgentExecutionHistoryEntry {
  stepId: string;
  tool: string;
  action: string;
  success: boolean;
  message: string;
  timestamp: number;
}

interface AgentExecutionContext {
  createdFiles: string[];
  createdFolders: string[];
  openedBrowser: boolean;
  openedTabs: string[];
  selectedFiles: string[];
  terminalOutputs: string[];
  variables: Record<string, unknown>;
  temporaryData: Record<string, unknown>;
  toolOutputs: Record<string, unknown>;
  executionHistory: AgentExecutionHistoryEntry[];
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
    context: AgentExecutionContext;
  };
}

const HISTORY_STORAGE_KEY = "agentos_history";
const MAX_HISTORY_ITEMS = 20;

const formatTimestamp = (value?: string): string => {
  if (!value) return new Date().toLocaleString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString();
};

const formatDuration = (startTime: number): string => {
  const durationMs = Date.now() - startTime;
  if (durationMs < 1000) return `${durationMs}ms`;
  return `${(durationMs / 1000).toFixed(2)}s`;
};

const formatToolOutput = (data: unknown): string => {
  if (data === undefined || data === null) return "(no data returned)";
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.join(", ") || "(empty)";
  try {
    return JSON.stringify(data);
  } catch {
    return String(data);
  }
};

const loadHistory = (): HistoryItem[] => {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
};

const saveHistory = (history: HistoryItem[]) => {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // localStorage unavailable — silently skip persistence
  }
};

const emptyMetrics: MetricsData = {
  currentGoal: "No active task",
  executionTime: 0,
  currentTool: "None",
  progress: 0,
};

export default function Home() {
  const isMobile = useIsMobile();
  const [appState, setAppState] = useState<AppState>("idle");
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [rightPanelOpen, setRightPanelOpen] = useState(!isMobile);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [execution, setExecution] = useState<ExecutionState>({
    prompt: "",
    steps: [],
    logs: [],
    currentStep: 0,
    executionTime: 0,
    metrics: emptyMetrics,
  });

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [appState, isMobile]);

  const addHistoryEntry = (prompt: string, success: boolean) => {
    setHistory(prev => {
      const next: HistoryItem[] = [
        {
          id: `${Date.now()}`,
          prompt,
          timestamp: new Date().toLocaleString(),
          success,
        },
        ...prev,
      ].slice(0, MAX_HISTORY_ITEMS);
      saveHistory(next);
      return next;
    });
  };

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
      metrics: { ...emptyMetrics, currentGoal: prompt },
    });
    setAppState("executing");
    setLogsExpanded(false);

    try {
      const response = await fetch("http://localhost:5000/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = (await response.json()) as AgentExecutionResponse;

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || `Request failed with status ${response.status}`
        );
      }

      const plan = data.plan ?? [];
      const completedSteps = data.execution?.completedSteps ?? [];
      const toolOutputs = data.execution?.context?.toolOutputs ?? {};
      const executionHistory = data.execution?.context?.executionHistory ?? [];

      const planSteps: ExecutionStep[] = plan.map((item, index) => ({
        id: String(item.id ?? index + 1),
        label: `${item.tool}: ${item.action}`,
        status:
          item.status === "completed"
            ? "complete"
            : item.status === "executing"
              ? "executing"
              : "pending",
      }));

      const planLogs: LogEntry[] = plan.map((item, index) => {
        const historyEntry = executionHistory.find(
          h => h.stepId === String(item.id ?? index + 1)
        );
        const rawOutput = toolOutputs[String(item.id ?? index + 1)];
        const outputText =
          rawOutput !== undefined ? ` -> ${formatToolOutput(rawOutput)}` : "";
        return {
          id: `plan-${item.id ?? index + 1}`,
          timestamp: formatTimestamp(data.timestamp),
          message: `${item.tool}: ${item.action}${outputText}`,
          type: historyEntry?.success === false ? "error" : "success",
        };
      });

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
      ];

      // Generic per-step results for TaskResult — same shape for every tool
      const toolResults: ToolStepResult[] = executionHistory.map(h => ({
        tool: h.tool,
        action: h.action,
        success: h.success,
        message: h.message,
      }));

      const overallSuccess = data.execution?.success ?? false;
      const uniqueTools = Array.from(new Set(plan.map(p => p.tool)));
      const progress =
        plan.length > 0 ? (completedSteps.length / plan.length) * 100 : 0;

      setExecution({
        prompt: data.prompt || prompt,
        steps: planSteps,
        logs: [...planLogs, ...successLogs],
        result: {
          success: overallSuccess,
          summary: data.message || "Task completed successfully.",
          details: {
            elapsedTime: formatDuration(startTime),
            toolResults,
          },
        },
        currentStep: planSteps.length > 0 ? planSteps.length - 1 : 0,
        executionTime: Date.now() - startTime,
        metrics: {
          currentGoal: data.prompt || prompt,
          executionTime: (Date.now() - startTime) / 1000,
          currentTool: uniqueTools.join(", ") || "None",
          progress,
        },
      });
      setAppState("complete");
      setLogsExpanded(true);
      addHistoryEntry(prompt, overallSuccess);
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
          details: { elapsedTime: formatDuration(startTime) },
        },
        currentStep: 0,
        executionTime: Date.now() - startTime,
        metrics: { ...prev.metrics, currentGoal: prompt },
      }));
      setAppState("idle");
      setLogsExpanded(true);
      addHistoryEntry(prompt, false);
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
      metrics: emptyMetrics,
    });
    setLogsExpanded(false);
  };

  const handleSelectHistory = (item: HistoryItem) => {
    handleExecute(item.prompt);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const shouldShowLogs = appState !== "idle" || execution.logs.length > 0;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {!isMobile && (
        <Sidebar
          onNewTask={handleNewTask}
          isOpen={sidebarOpen}
          taskHistory={history}
          onSelectHistory={handleSelectHistory}
        />
      )}
      {isMobile && (
        <Sidebar
          onNewTask={handleNewTask}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          taskHistory={history}
          onSelectHistory={handleSelectHistory}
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
              metrics={execution.metrics}
              isExecuting={appState === "executing"}
            />
          )}
        </div>
      </div>
    </div>
  );
}
