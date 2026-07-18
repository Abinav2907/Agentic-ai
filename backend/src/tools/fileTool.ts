import { promises as fs } from "fs";
import path from "path";
import { Tool, ToolResult } from "./tool.js";

export class FileTool implements Tool {
  name = "filesystem";

  async execute(
    action: string,
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    console.log("arguments.length =", arguments.length);
    console.log("arguments[0] =", arguments[0]);
    console.log("arguments[1] =", arguments[1]);

    console.log("action =", action);
    console.log("parameters =", parameters);

    switch (action) {
      case "read_directory":
        return this.readDirectory(parameters);

      case "create_directory":
        return this.createDirectory(parameters);

      case "move_files":
        return this.moveFiles(parameters);

      default:
        return {
          success: false,
          message: `Unknown action: ${action}`,
        };
    }
  }

  private async readDirectory(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const folderPath = parameters.path as string;

      const files = await fs.readdir(folderPath);

      return {
        success: true,
        message: "Directory read successfully.",
        data: files,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to read directory: ${error}`,
      };
    }
  }

  private async createDirectory(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const folderPath = parameters.path as string;

      await fs.mkdir(folderPath, {
        recursive: true,
      });

      return {
        success: true,
        message: `Directory created: ${folderPath}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to create directory: ${error}`,
      };
    }
  }

  private async moveFiles(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    console.log("Move Files:", parameters);

    return {
      success: true,
      message: "Move files will be implemented next.",
    };
  }
}
