import { FileTool } from "./fileTool.js";
import { BrowserTool } from "./browserTool.js";
import { ApplicationTool } from "./applicationTool.js";
import { ClipboardTool } from "./clipboardTool.js";
import { SystemTool } from "./systemTool.js";

export class ToolRegistry {
  private tools = {
    filesystem: new FileTool(),
    browser: new BrowserTool(),
    application: new ApplicationTool(),
    clipboard: new ClipboardTool(),
    system: new SystemTool(),
  };

  getTool(name: string) {
    return this.tools[name as keyof typeof this.tools];
  }

  /** Returns every registered tool name — useful for building the planner's system prompt. */
  listToolNames(): string[] {
    return Object.keys(this.tools);
  }
}
