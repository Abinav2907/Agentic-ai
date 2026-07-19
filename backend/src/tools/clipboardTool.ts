import { exec } from "child_process";
import { promisify } from "util";
import { Tool, ToolResult } from "./tool.js";
import { ExecutionContext } from "../memory/memory.js";

const execAsync = promisify(exec);

/**
 * ClipboardTool — copy/paste/cut using Windows PowerShell's
 * Set-Clipboard / Get-Clipboard, so no extra npm package is required.
 *
 * Text is base64-encoded before being embedded in the shell command,
 * then decoded inside PowerShell. This avoids issues with newlines,
 * quotes, and other special characters breaking the command when it
 * passes through cmd.exe (which exec() uses under the hood on Windows).
 *
 * "cut" is implemented as copy + a contextUpdate flag, since an actual
 * cut/delete depends on what's being cut (file vs text) — pair this with
 * FileTool.delete_file in the plan if the intent is cutting a file.
 *
 * Actions: copy, paste, cut
 */
export class ClipboardTool implements Tool {
  name = "clipboard";

  private ok(
    message: string,
    data?: unknown,
    contextUpdates?: Record<string, unknown>
  ): ToolResult {
    return { success: true, message, data, contextUpdates };
  }

  private fail(message: string): ToolResult {
    return { success: false, message };
  }

  async execute(
    action: string,
    parameters: Record<string, unknown>,
    context?: ExecutionContext
  ): Promise<ToolResult> {
    try {
      switch (action) {
        case "copy":
          return await this.copy(parameters.text as string);

        case "paste":
          return await this.paste();

        case "cut":
          return await this.cut(parameters.text as string);

        default:
          return this.fail(`Unknown clipboard action: ${action}`);
      }
    } catch (err: any) {
      return this.fail(
        `ClipboardTool error during "${action}": ${err.message}`
      );
    }
  }

  private async copy(text: string): Promise<ToolResult> {
    if (typeof text !== "string") {
      return this.fail("copy requires a 'text' string parameter");
    }

    const encoded = Buffer.from(text, "utf16le").toString("base64");

    await execAsync(
      `powershell -NoProfile -Command "Set-Clipboard -Value ([System.Text.Encoding]::Unicode.GetString([System.Convert]::FromBase64String('${encoded}')))"`
    );

    return this.ok(
      "Copied text to clipboard",
      { text },
      { variables: { clipboard: text } }
    );
  }

  private async paste(): Promise<ToolResult> {
    const { stdout } = await execAsync(
      `powershell -NoProfile -Command "Get-Clipboard"`
    );
    const text = stdout.trimEnd();
    return this.ok("Pasted from clipboard", { text });
  }

  private async cut(text: string): Promise<ToolResult> {
    const copied = await this.copy(text);
    if (!copied.success) return copied;
    return this.ok(
      "Text copied for cut — pair with a delete/file-remove step to complete the cut",
      { text },
      { variables: { clipboard: text, lastCutPending: true } }
    );
  }
}
