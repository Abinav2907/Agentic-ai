import { motion } from "framer-motion";
import {
  Plus,
  Clock,
  Bookmark,
  Settings,
  Info,
  ChevronDown,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/components/ResponsiveLayout";

export interface HistoryItem {
  id: string;
  prompt: string;
  timestamp: string;
  success: boolean;
}

interface SidebarProps {
  onNewTask?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
  taskHistory?: HistoryItem[];
  onSelectHistory?: (item: HistoryItem) => void;
}

export default function Sidebar({
  onNewTask,
  isOpen = true,
  onClose,
  taskHistory = [],
  onSelectHistory,
}: SidebarProps) {
  const isMobile = useIsMobile();
  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    history: true,
    saved: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <>
      {isMobile && isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40"
        />
      )}

      <motion.aside
        initial={{ x: -300, opacity: 0 }}
        animate={{
          x: isMobile && !isOpen ? -300 : 0,
          opacity: isMobile && !isOpen ? 0 : 1,
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`${
          isMobile ? "fixed left-0 top-0 z-50 w-64" : "w-64"
        } bg-background border-r border-border flex flex-col h-screen overflow-hidden`}
      >
        {/* Header with Logo */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center flex-shrink-0">
              <img
                src="/manus-storage/agentos-logo_6975871d.png"
                alt="AgentOS"
                className="w-8 h-8"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-foreground">AgentOS</h1>
              <p className="text-xs text-muted-foreground">Your AI Agent</p>
            </div>
          </div>
          {isMobile && (
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors duration-150 flex-shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* New Task Button */}
        <div className="px-6 py-3 border-b border-border">
          <Button
            onClick={onNewTask}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Task History Section — real prompts from actual executions */}
          <div className="border-b border-border">
            <button
              onClick={() => toggleSection("history")}
              className="w-full px-6 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors duration-150"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Recent</span>
              </div>
              <motion.div
                animate={{ rotate: expandedSections.history ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            </button>

            <motion.div
              initial={false}
              animate={{
                height: expandedSections.history ? "auto" : 0,
                opacity: expandedSections.history ? 1 : 0,
              }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-6 py-2 space-y-1">
                {taskHistory.length === 0 ? (
                  <p className="text-xs text-muted-foreground/70 px-3 py-2">
                    No tasks run yet
                  </p>
                ) : (
                  taskHistory.map((item, idx) => (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => onSelectHistory?.(item)}
                      className="w-full text-left text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors duration-150 truncate"
                      title={item.prompt}
                    >
                      {item.success ? "" : "⚠️ "}
                      {item.prompt}
                    </motion.button>
                  ))
                )}
              </div>
            </motion.div>
          </div>

          {/* Saved Tasks Section — no save feature implemented yet, so this
              is an honest empty state instead of fake placeholder data */}
          <div className="border-b border-border">
            <button
              onClick={() => toggleSection("saved")}
              className="w-full px-6 py-3 flex items-center justify-between hover:bg-secondary/50 transition-colors duration-150"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Bookmark className="w-4 h-4" />
                <span className="text-sm font-medium">Saved</span>
              </div>
              <motion.div
                animate={{ rotate: expandedSections.saved ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </motion.div>
            </button>

            <motion.div
              initial={false}
              animate={{
                height: expandedSections.saved ? "auto" : 0,
                opacity: expandedSections.saved ? 1 : 0,
              }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-6 py-2">
                <p className="text-xs text-muted-foreground/70 px-3 py-2">
                  Saved tasks aren't implemented yet
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="border-t border-border p-6 space-y-2">
          <button className="w-full flex items-center gap-2 text-muted-foreground hover:text-foreground px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors duration-150">
            <Settings className="w-4 h-4" />
            <span className="text-sm">Settings</span>
          </button>
          <button className="w-full flex items-center gap-2 text-muted-foreground hover:text-foreground px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors duration-150">
            <Info className="w-4 h-4" />
            <span className="text-sm">About</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}
