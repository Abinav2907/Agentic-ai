import { promises as fs } from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { Tool, ToolResult } from "./tool.js";

const execAsync = promisify(exec);

export class FileTool implements Tool {
  name = "filesystem";

  async execute(
    action: string,
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    switch (action) {
      case "read_directory":
        return this.readDirectory(parameters);

      case "create_directory":
        return this.createDirectory(parameters);

      case "move_files":
        return this.moveFiles(parameters);

      case "create_file":
        return this.createFile(parameters);

      case "write_file":
        return this.writeFile(parameters);

      case "open_file":
      case "open_folder":
        return this.openPath(parameters);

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

      await fs.mkdir(folderPath, { recursive: true });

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

  /**
   * create_file — creates a new file. Fails if the file already exists,
   * to avoid silently clobbering something the user didn't ask to overwrite.
   * If parameters.content is provided, it's written immediately;
   * otherwise an empty file is created.
   */
  private async createFile(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const filePath = parameters.path as string;
      const content = (parameters.content as string) ?? "";

      if (!filePath) {
        return {
          success: false,
          message: "create_file requires a 'path' parameter",
        };
      }

      // Ensure parent directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });

      // 'wx' flag = write, fail if the file already exists
      await fs.writeFile(filePath, content, { flag: "wx" });

      return {
        success: true,
        message: `File created: ${filePath}`,
        data: { path: filePath },
        contextUpdates: {
          createdFiles: [filePath],
        },
      };
    } catch (error: any) {
      if (error.code === "EEXIST") {
        return {
          success: false,
          message: `File already exists: ${parameters.path}. Use write_file to overwrite it.`,
        };
      }
      return {
        success: false,
        message: `Failed to create file: ${error}`,
      };
    }
  }

  /**
   * write_file — overwrites (or creates) a file with the given content.
   * Unlike create_file, this will happily replace existing content.
   */
  private async writeFile(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const filePath = parameters.path as string;
      const content = (parameters.content as string) ?? "";

      if (!filePath) {
        return {
          success: false,
          message: "write_file requires a 'path' parameter",
        };
      }

      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, content);

      return {
        success: true,
        message: `File written: ${filePath}`,
        data: { path: filePath },
        contextUpdates: {
          createdFiles: [filePath],
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to write file: ${error}`,
      };
    }
  }

  /**
   * move_files — actually moves a file from source to destination.
   * Uses fs.rename, which works for moves within the same filesystem/drive.
   * If source and destination are on different drives, fs.rename throws
   * EXDEV — in that case we fall back to copy + delete.
   */
  private async moveFiles(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const source = parameters.source as string;
      const destination = parameters.destination as string;

      if (!source || !destination) {
        return {
          success: false,
          message: "move_files requires 'source' and 'destination' parameters",
        };
      }

      await fs.mkdir(path.dirname(destination), { recursive: true });

      try {
        await fs.rename(source, destination);
      } catch (err: any) {
        if (err.code === "EXDEV") {
          // Cross-device move: copy then delete original
          await fs.copyFile(source, destination);
          await fs.unlink(source);
        } else {
          throw err;
        }
      }

      return {
        success: true,
        message: `Moved ${source} -> ${destination}`,
        data: { source, destination },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to move file: ${error}`,
      };
    }
  }

  /**
   * open_file / open_folder — opens a path with its OS-registered default
   * handler (default app for a file, File Explorer for a folder).
   * Verifies the path exists first, so a bad path returns a clean
   * "not found" failure (which the Executor treats as non-retryable)
   * instead of a silent no-op or a hung shell call.
   */
  private async openPath(
    parameters: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      const targetPath = parameters.path as string;

      if (!targetPath) {
        return {
          success: false,
          message: "open_file/open_folder requires a 'path' parameter",
        };
      }

      try {
        await fs.access(targetPath);
      } catch {
        return {
          success: false,
          message: `Path does not exist: ${targetPath}`,
        };
      }

      await execAsync(`start "" "${targetPath}"`, { shell: "cmd.exe" as any });

      return {
        success: true,
        message: `Opened: ${targetPath}`,
        data: { path: targetPath },
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to open path: ${error}`,
      };
    }
  }
}
