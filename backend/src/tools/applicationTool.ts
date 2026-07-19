import { exec } from "child_process";
import { promisify } from "util";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { Tool, ToolResult } from "./tool.js";
import { ExecutionContext } from "../memory/memory.js";

const execAsync = promisify(exec);

export class ApplicationTool implements Tool {
  name = "application";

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
        case "open_application":
          return await this.openApplication(parameters.name as string);
        case "close_application":
          return await this.closeApplication(parameters.name as string);
        case "focus_window":
          return await this.focusWindow(parameters.title as string);
        case "minimize_window":
          return await this.setWindowState(
            parameters.title as string,
            "Minimize"
          );
        case "maximize_window":
          return await this.setWindowState(
            parameters.title as string,
            "Maximize"
          );
        default:
          return this.fail(`Unknown application action: ${action}`);
      }
    } catch (err: any) {
      return this.fail(
        `ApplicationTool error during "${action}": ${err.message}`
      );
    }
  }

  private async runPowerShellScript(script: string): Promise<string> {
    const tempPath = path.join(
      os.tmpdir(),
      `agentos-${crypto.randomUUID()}.ps1`
    );
    await fs.writeFile(tempPath, script, "utf8");
    try {
      const { stdout } = await execAsync(
        `powershell -NoProfile -ExecutionPolicy Bypass -File "${tempPath}"`
      );
      return stdout;
    } finally {
      await fs.unlink(tempPath).catch(() => {});
    }
  }

  private async openApplication(name: string): Promise<ToolResult> {
    if (!name) {
      return this.fail("open_application requires a 'name' parameter");
    }
    const escapedName = name.replace(/'/g, "''");
    const lookupScript = `
$app = Get-StartApps | Where-Object { $_.Name -like '*${escapedName}*' } | Select-Object -First 1
if ($app) { Write-Output $app.AppID } else { Write-Output "NOT_FOUND" }
`;
    let appId = "";
    try {
      const stdout = await this.runPowerShellScript(lookupScript);
      appId = stdout.trim();
    } catch {
      appId = "";
    }
    if (appId && appId !== "NOT_FOUND") {
      await execAsync(`explorer.exe shell:AppsFolder\\${appId}`);
      return this.ok(`Opened application: ${name}`, { name, appId });
    }
    try {
      await execAsync(`start "" "${name}"`, { shell: "cmd.exe" as any });
      return this.ok(
        `Attempted direct launch of: ${name} (not found in Start Menu index — verify it actually opened)`,
        { name }
      );
    } catch (err: any) {
      return this.fail(
        `Could not open application: ${name}. Not found in Start Menu apps or as a direct executable.`
      );
    }
  }

  private async closeApplication(name: string): Promise<ToolResult> {
    const processName = name.endsWith(".exe") ? name : `${name}.exe`;
    await execAsync(`taskkill /IM "${processName}" /F`);
    return this.ok(`Closed application: ${processName}`);
  }

  /**
   * Builds a PowerShell snippet that enumerates all visible top-level
   * windows and returns the handle of the first one whose title CONTAINS
   * the given fragment (case-insensitive, via -like "*text*").
   *
   * This replaces the old FindWindow-based lookup, which required an
   * EXACT full title match. That's why "Notepad" never matched — the
   * real window title is something like "Untitled - Notepad" or
   * "myfile.txt - Notepad", never just "Notepad" on its own. Partial
   * matching here mirrors how open_application already fuzzy-matches
   * app names via Get-StartApps -like.
   *
   * Sets $script:target to the matching window handle (as Int64) or
   * leaves it at 0 if nothing matched; the caller's script continues
   * after this snippet using $script:target.
   */
  private windowEnumSnippet(titleFragment: string): string {
    const escaped = titleFragment.replace(/'/g, "''");
    return `
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WinEnum {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")]
  public static extern bool EnumWindows(EnumWindowsProc enumProc, IntPtr lParam);
  [DllImport("user32.dll")]
  public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
  [DllImport("user32.dll")]
  public static extern bool IsWindowVisible(IntPtr hWnd);
}
"@

$script:target = [IntPtr]::Zero
$callback = {
  param($hWnd, $lParam)
  if ([WinEnum]::IsWindowVisible($hWnd)) {
    $sb = New-Object System.Text.StringBuilder 256
    [WinEnum]::GetWindowText($hWnd, $sb, 256) | Out-Null
    $title = $sb.ToString()
    if ($title -and $title -like "*${escaped}*") {
      $script:target = $hWnd
      return $false
    }
  }
  return $true
}
[WinEnum]::EnumWindows($callback, [IntPtr]::Zero) | Out-Null
`;
  }

  private async focusWindow(title: string): Promise<ToolResult> {
    if (!title) {
      return this.fail("focus_window requires a 'title' parameter");
    }

    const script = `
${this.windowEnumSnippet(title)}
if ($script:target -eq [IntPtr]::Zero) {
  Write-Output "NOT_FOUND"
} else {
  Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinFocus {
  [DllImport("user32.dll")]
  public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")]
  public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
}
"@
  [WinFocus]::ShowWindowAsync($script:target, 9) | Out-Null
  [WinFocus]::SetForegroundWindow($script:target) | Out-Null
  Write-Output "OK"
}
`;
    const stdout = await this.runPowerShellScript(script);
    if (stdout.includes("NOT_FOUND")) {
      return this.fail(`No window found matching title: ${title}`);
    }
    return this.ok(`Focused window matching: ${title}`);
  }

  private async setWindowState(
    title: string,
    state: "Minimize" | "Maximize"
  ): Promise<ToolResult> {
    if (!title) {
      return this.fail(
        `${state.toLowerCase()}_window requires a 'title' parameter`
      );
    }

    const script = `
${this.windowEnumSnippet(title)}
if ($script:target -eq [IntPtr]::Zero) {
  Write-Output "NOT_FOUND"
} else {
  Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32 {
  [DllImport("user32.dll")]
  public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);
}
"@
  [Win32]::ShowWindowAsync($script:target, ${state === "Minimize" ? 6 : 3}) | Out-Null
  Write-Output "OK"
}
`;
    const stdout = await this.runPowerShellScript(script);
    if (stdout.includes("NOT_FOUND")) {
      return this.fail(`No window found matching title: ${title}`);
    }
    return this.ok(`${state}d window matching: ${title}`);
  }
}
