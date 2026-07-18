import { motion } from "framer-motion";
import { ChevronDown, Copy, Download } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
}

interface ExecutionLogsProps {
  logs: LogEntry[];
  isExpanded?: boolean;
  onToggle?: () => void;
}

export default function ExecutionLogs({
  logs,
  isExpanded = false,
  onToggle,
}: ExecutionLogsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isAtBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight < 50;
    setAutoScroll(isAtBottom);
  };

  const getLogColor = (type?: string) => {
    switch (type) {
      case "success":
        return "text-green-400";
      case "warning":
        return "text-yellow-400";
      case "error":
        return "text-red-400";
      default:
        return "text-muted-foreground";
    }
  };

  const copyLogs = () => {
    const text = logs.map((log) => `[${log.timestamp}] ${log.message}`).join("\n");
    navigator.clipboard.writeText(text);
  };

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
      }}
      transition={{ duration: 0.3 }}
      className="border-t border-border overflow-hidden"
    >
      {/* Header */}
      <div className="bg-secondary/30 px-6 py-3 flex items-center justify-between">
        <button
          onClick={onToggle}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.div>
          <span className="text-sm font-medium">Execution Logs</span>
          <span className="text-xs text-muted-foreground ml-2">
            ({logs.length} entries)
          </span>
        </button>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={copyLogs}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Logs Container */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="bg-background/50 max-h-64 overflow-y-auto font-mono text-xs"
      >
        <div className="p-4 space-y-1">
          {logs.length === 0 ? (
            <p className="text-muted-foreground">No logs yet...</p>
          ) : (
            logs.map((log, idx) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.02 }}
                className="flex gap-3"
              >
                <span className="text-muted-foreground/60 flex-shrink-0">
                  [{log.timestamp}]
                </span>
                <span className={getLogColor(log.type)}>{log.message}</span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
