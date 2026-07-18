import { FileTool } from "./fileTool.js";

export class ToolRegistry {
  private tools = {
    filesystem: new FileTool(),
  };

  getTool(name: string) {
    return this.tools[name as keyof typeof this.tools];
  }
}
