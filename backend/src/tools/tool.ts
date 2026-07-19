import { ExecutionContext } from "../memory/memory.js";

export interface ToolResult {
  success: boolean;
  message: string;
  data?: unknown;
  /**
   * Optional partial updates this tool wants merged into the shared
   * ExecutionContext after this step completes. See ExecutionContext.applyUpdates().
   * Optional and additive — existing tools that don't return this still work.
   */
  contextUpdates?: Record<string, unknown>;
}

export interface Tool {
  name: string;

  /**
   * context is optional so existing tools (e.g. fileTool.ts) that don't
   * accept a third argument keep compiling and working exactly as before.
   * New tools (BrowserTool, ApplicationTool, ClipboardTool, SystemTool)
   * accept it so they can read prior step results and write their own back.
   */
  execute(
    action: string,
    parameters: Record<string, unknown>,
    context?: ExecutionContext
  ): Promise<ToolResult>;
}
