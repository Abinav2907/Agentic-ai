import { motion } from "framer-motion";
import { Send, Sparkles, Terminal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PromptInputProps {
  onExecute?: (prompt: string) => void;
  isExecuting?: boolean;
}

const examplePrompts = [
  "Organize my Downloads folder",
  "Rename all PDF files",
  "Find duplicate images",
  "Open VS Code and start my backend",
  "Move screenshots into Screenshots folder",
];

export default function PromptInput({
  onExecute,
  isExecuting = false,
}: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [selectedExample, setSelectedExample] = useState<number | null>(null);

  const handleExecute = () => {
    if (prompt.trim()) {
      onExecute?.(prompt);
      setPrompt("");
      setSelectedExample(null);
    }
  };

  const handleExampleClick = (example: string, index: number) => {
    setPrompt(example);
    setSelectedExample(index);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isExecuting) {
      e.preventDefault();
      handleExecute();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-12"
    >
      {/* Main Input Section */}
      <div className="w-full max-w-3xl">
        {/* Title with Terminal Icon */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/20 border border-accent/30">
              <Terminal className="w-4 h-4 text-accent" />
            </div>
            <h3 className="text-3xl md:text-4xl font-bold text-foreground">
              What would you like your computer to do today?
            </h3>
          </div>
          <p className="text-muted-foreground text-sm md:text-base ml-11">
            Describe any task and AgentOS will execute it for you
          </p>
        </motion.div>

        {/* Input Area with Terminal Styling */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-card border border-border rounded-lg p-6 mb-6 shadow-lg relative overflow-hidden"
        >
          {/* Terminal-like top bar */}
          <div className="absolute top-0 left-0 right-0 h-8 bg-secondary/50 border-b border-border flex items-center px-4 gap-2">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500/60" />
              <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
              <div className="w-2 h-2 rounded-full bg-green-500/60" />
            </div>
            <span className="text-xs text-muted-foreground ml-2">agent-prompt</span>
          </div>

          {/* Input with padding for terminal bar */}
          <div className="pt-6">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What would you like your computer to do today?"
              disabled={isExecuting}
              className="w-full bg-transparent text-foreground placeholder-muted-foreground/50 resize-none focus:outline-none text-base md:text-lg leading-relaxed h-24 font-mono"
            />

            {/* Input Footer */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mt-4 pt-4 border-t border-border gap-4">
              <div className="text-xs text-muted-foreground">
                {prompt.length > 0 && (
                  <span>
                    {prompt.length} characters • Shift+Enter for new line
                  </span>
                )}
              </div>
              <Button
                onClick={handleExecute}
                disabled={!prompt.trim() || isExecuting}
                className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExecuting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Sparkles className="w-4 h-4" />
                    </motion.div>
                    Executing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Execute
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Example Prompts with Terminal Styling */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 bg-accent rounded-sm" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Quick Start Examples
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {examplePrompts.map((example, idx) => (
              <motion.button
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + idx * 0.05 }}
                onClick={() => handleExampleClick(example, idx)}
                className={`text-left px-4 py-3 rounded-lg border transition-all duration-200 font-mono text-xs md:text-sm ${
                  selectedExample === idx
                    ? "bg-accent/10 border-accent text-foreground"
                    : "border-border bg-secondary/30 text-muted-foreground hover:border-accent/50 hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <span className="text-accent/70">$ </span>
                {example}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
