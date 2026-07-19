import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

// Generic per-step result — works identically for every current and
// future tool (filesystem, browser, terminal, whatever comes next).
// Nothing here references a specific tool by name.
export interface ToolStepResult {
  tool: string;
  action: string;
  success: boolean;
  message: string;
}

export interface TaskResultData {
  success: boolean;
  summary: string;
  details?: {
    elapsedTime?: string;
    toolResults?: ToolStepResult[];
  };
}

interface TaskResultProps {
  result: TaskResultData;
  onNewTask?: () => void;
}

export default function TaskResult({ result, onNewTask }: TaskResultProps) {
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  const toolResults = result.details?.toolResults ?? [];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 flex flex-col items-center justify-center px-8 py-12"
    >
      <div className="w-full max-w-2xl">
        {/* Icon */}
        <motion.div
          variants={itemVariants}
          className="flex justify-center mb-6"
        >
          {result.success ? (
            <motion.div
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              <CheckCircle2 className="w-16 h-16 text-green-500" />
            </motion.div>
          ) : (
            <motion.div
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ duration: 0.5, type: "spring" }}
            >
              <AlertCircle className="w-16 h-16 text-destructive" />
            </motion.div>
          )}
        </motion.div>

        {/* Summary */}
        <motion.div variants={itemVariants} className="text-center mb-8">
          <h3 className="text-3xl font-bold text-foreground mb-2">
            {result.success ? "Task Complete!" : "Task Failed"}
          </h3>
          <p className="text-lg text-muted-foreground">{result.summary}</p>
        </motion.div>

        {/* Generic per-step results — same rendering regardless of which
            tools ran, so a new tool (e.g. terminal) needs zero UI changes */}
        {toolResults.length > 0 && (
          <motion.div variants={itemVariants} className="space-y-2 mb-8">
            {toolResults.map((step, idx) => (
              <div
                key={idx}
                className="bg-card border border-border rounded-lg p-3 flex items-start gap-3"
              >
                {step.success ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {step.tool}: {step.action}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {step.message}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {result.details?.elapsedTime && (
          <motion.div variants={itemVariants} className="mb-8">
            <div className="bg-card border border-border rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">
                  Elapsed Time
                </p>
              </div>
              <p className="text-lg font-bold text-accent">
                {result.details.elapsedTime}
              </p>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex gap-4 justify-center"
        >
          <Button
            onClick={onNewTask}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 transition-all duration-200"
          >
            <Zap className="w-4 h-4" />
            New Task
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
