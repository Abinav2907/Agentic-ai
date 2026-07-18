import { motion } from "framer-motion";
import { X, Zap, Cpu, BarChart3, Clock } from "lucide-react";
import { useState, useEffect } from "react";

interface MetricsData {
  currentGoal: string;
  executionTime: number;
  tokensUsed: number;
  currentTool: string;
  memoryUsed: number;
  progress: number;
}

interface RightPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  metrics?: MetricsData;
  isExecuting?: boolean;
}

export default function RightPanel({
  isOpen = true,
  onClose,
  metrics = {
    currentGoal: "Organizing Downloads folder",
    executionTime: 2.34,
    tokensUsed: 1240,
    currentTool: "File System Manager",
    memoryUsed: 128,
    progress: 65,
  },
  isExecuting = false,
}: RightPanelProps) {
  const [displayedMetrics, setDisplayedMetrics] = useState(metrics);

  useEffect(() => {
    if (!isExecuting) return;

    const interval = setInterval(() => {
      setDisplayedMetrics((prev) => ({
        ...prev,
        executionTime: prev.executionTime + 0.1,
        tokensUsed: prev.tokensUsed + Math.floor(Math.random() * 50),
        memoryUsed: Math.min(prev.memoryUsed + Math.random() * 2, 512),
        progress: Math.min(prev.progress + Math.random() * 5, 100),
      }));
    }, 500);

    return () => clearInterval(interval);
  }, [isExecuting]);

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
            {displayedMetrics.currentGoal}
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
              {displayedMetrics.executionTime.toFixed(2)}s
            </p>
          </div>

          {/* Tokens Used */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Tokens Used
              </p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {displayedMetrics.tokensUsed.toLocaleString()}
            </p>
          </div>

          {/* Current Tool */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="w-4 h-4 text-blue-500" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Current Tool
              </p>
            </div>
            <p className="text-sm text-foreground font-medium">
              {displayedMetrics.currentTool}
            </p>
          </div>

          {/* Memory Used */}
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-purple-500" />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Memory Used
              </p>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {displayedMetrics.memoryUsed.toFixed(1)}MB
            </p>
          </div>
        </motion.div>

        {/* Progress Bar */}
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
              {Math.round(displayedMetrics.progress)}%
            </p>
          </div>
          <div className="w-full bg-secondary/50 rounded-full h-2 overflow-hidden">
            <motion.div
              animate={{ width: `${displayedMetrics.progress}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-gradient-to-r from-accent to-blue-600 rounded-full"
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
