import { motion } from "framer-motion";
import { Zap, Wifi, Cpu, Menu } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  agentName?: string;
  status?: "idle" | "executing" | "complete";
  connectedTools?: number;
  onMenuClick?: () => void;
}

export default function Header({
  agentName = "AgentOS",
  status = "idle",
  connectedTools = 12,
  onMenuClick,
}: HeaderProps) {
  const statusConfig = {
    idle: {
      label: "Ready",
      color: "bg-green-500/20 text-green-400",
      icon: Zap,
    },
    executing: {
      label: "Executing",
      color: "bg-blue-500/20 text-blue-400",
      icon: Cpu,
    },
    complete: {
      label: "Complete",
      color: "bg-green-500/20 text-green-400",
      icon: Zap,
    },
  };

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-background border-b border-border px-4 md:px-8 py-4 flex items-center justify-between"
    >
      {/* Left: Agent Name with Menu Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-foreground">
            {agentName}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Autonomous Personal Computer Agent
          </p>
        </div>
      </div>

      {/* Right: Status and Tools */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Status Badge */}
        <motion.div
          animate={{
            scale: status === "executing" ? [1, 1.05, 1] : 1,
          }}
          transition={{
            duration: 2,
            repeat: status === "executing" ? Infinity : 0,
          }}
        >
          <Badge className={`${currentStatus.color} border-0 gap-2 px-2 md:px-3 py-1 text-xs md:text-sm`}>
            <StatusIcon className="w-3 h-3" />
            <span className="hidden sm:inline">{currentStatus.label}</span>
          </Badge>
        </motion.div>

        {/* Connected Tools */}
        <Badge
          variant="outline"
          className="border-border text-muted-foreground gap-2 px-2 md:px-3 py-1 text-xs md:text-sm"
        >
          <Wifi className="w-3 h-3" />
          <span className="hidden sm:inline">{connectedTools} Tools</span>
          <span className="sm:hidden">{connectedTools}</span>
        </Badge>
      </div>
    </motion.header>
  );
}
