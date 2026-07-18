import { motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";

export interface ExecutionStep {
  id: string;
  label: string;
  status: "pending" | "executing" | "complete";
  timestamp?: string;
}

interface ExecutionTimelineProps {
  steps: ExecutionStep[];
  currentStep?: number;
}

export default function ExecutionTimeline({
  steps,
  currentStep = 0,
}: ExecutionTimelineProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-3"
    >
      {steps.map((step, idx) => (
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1, duration: 0.3 }}
          className="flex items-start gap-4"
        >
          {/* Status Icon */}
          <div className="mt-1">
            {step.status === "complete" && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              </motion.div>
            )}
            {step.status === "executing" && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-5 h-5 text-accent" />
              </motion.div>
            )}
            {step.status === "pending" && (
              <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
            )}
          </div>

          {/* Step Content */}
          <div className="flex-1 pt-0.5">
            <motion.div
              animate={{
                color:
                  step.status === "complete"
                    ? "#E4E4E7"
                    : step.status === "executing"
                      ? "#3B82F6"
                      : "#71717A",
              }}
              transition={{ duration: 0.3 }}
              className="text-sm font-medium"
            >
              {step.label}
            </motion.div>
            {step.timestamp && (
              <p className="text-xs text-muted-foreground mt-1">
                {step.timestamp}
              </p>
            )}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
