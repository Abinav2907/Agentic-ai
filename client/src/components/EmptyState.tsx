import { motion } from "framer-motion";

export default function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex-1 flex flex-col items-center justify-center px-8 py-12"
    >
      <div className="text-center max-w-md">
        {/* Illustration */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <img
            src="/manus-storage/agentos-empty-state_0f6a209d.png"
            alt="AgentOS Waiting"
            className="w-48 h-48 mx-auto"
          />
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <h3 className="text-2xl font-bold text-foreground mb-2">
            Your AI agent is waiting for instructions.
          </h3>
          <p className="text-muted-foreground">
            Describe any task you'd like to accomplish, and AgentOS will execute it for you.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
