import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TaskResultData {
  success: boolean;
  summary: string;
  details?: {
    filesProcessed?: number;
    filesMoved?: number;
    foldersCreated?: number;
    filesRenamed?: number;
    elapsedTime?: string;
  };
}

interface TaskResultProps {
  result: TaskResultData;
  onNewTask?: () => void;
}

export default function TaskResult({ result, onNewTask }: TaskResultProps) {
  console.log("TaskResult Rendered", result);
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

        {/* Details Grid */}
        {result.details && (
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            {result.details.filesProcessed !== undefined && (
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-accent">
                  {result.details.filesProcessed}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Files Processed
                </p>
              </div>
            )}

            {result.details.filesMoved !== undefined && (
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-green-500">
                  {result.details.filesMoved}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Files Moved
                </p>
              </div>
            )}

            {result.details.foldersCreated !== undefined && (
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-blue-500">
                  {result.details.foldersCreated}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Folders Created
                </p>
              </div>
            )}

            {result.details.filesRenamed !== undefined && (
              <div className="bg-card border border-border rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-purple-500">
                  {result.details.filesRenamed}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Files Renamed
                </p>
              </div>
            )}

            {result.details.elapsedTime && (
              <div className="bg-card border border-border rounded-lg p-4 text-center md:col-span-4">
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
            )}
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
          <Button
            variant="outline"
            className="border-border text-foreground hover:bg-secondary/50"
          >
            View Details
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
