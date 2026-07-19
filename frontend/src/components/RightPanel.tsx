import { motion } from "framer-motion";
import { X, Cpu, BarChart3, Clock } from "lucide-react";

export interface MetricsData {
  currentGoal: string;
  executionTime: number; // seconds
  currentTool: string;
  progress: number; // 0-100
  tokensUsed?: number; // omitted until backend reports real usage
  memoryUsed?: number; // omitted until backend reports real usage
}

interface RightPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  metrics: MetricsData;
  isExecuting?: boolean;
}

export default function RightPanel({
  isOpen = true,
  onClose,
  metrics,
  isExecuting = false,
}: RightPanelProps) {
  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{
        x: isOpen ? 0 : 400,
        opacity: isOpen ? 1 : 0,
      }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-80 bg-background border-l border-border flex flex-col h-screen overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground">Agent Details</h3>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Current Goal */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Current Goal
          </p>
          <p className="text-sm text-foreground leading-relaxed">
            {metrics.currentGoal || "No active task"}
          </p>
        </motion.div>

        {/* Metrics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          {/* Execution Time */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-accent" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Execution Time
              </p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {metrics.executionTime.toFixed(2)}s
            </p>
          </div>

          {/* Current Tool — generic, works for any tool name including
              future ones (terminal, git, etc.) with zero code changes */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-blue-500" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Current Tool
              </p>
            </div>
            <p className="text-sm text-foreground font-medium">
              {metrics.currentTool || "None"}
            </p>
          </div>

          {/* Tokens / Memory — only rendered once the backend actually
              reports them; no fabricated numbers */}
          {metrics.tokensUsed !== undefined && (
            <div className="bg-card border border-border rounded-lg p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Tokens Used
              </p>
              <p className="text-2xl font-bold text-foreground">
                {metrics.tokensUsed.toLocaleString()}
              </p>
            </div>
          )}

          {metrics.memoryUsed !== undefined && (
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-purple-500" />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Memory Used
                </p>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {metrics.memoryUsed.toFixed(1)}MB
              </p>
            </div>
          )}
        </motion.div>

        {/* Progress Bar — real, derived from completedSteps / plan length */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Overall Progress
            </p>
            <p className="text-sm font-bold text-accent">
              {Math.round(metrics.progress)}%
            </p>
          </div>
          <div className="w-full bg-secondary/50 rounded-full h-2 overflow-hidden">
            <motion.div
              animate={{ width: `${metrics.progress}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-gradient-to-r from-accent to-blue-600 rounded-full"
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
