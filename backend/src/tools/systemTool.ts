import os from "os";
import { exec } from "child_process";
import { promisify } from "util";
import { Tool, ToolResult } from "./tool.js";
import { ExecutionContext } from "../memory/memory.js";

const execAsync = promisify(exec);

/**
 * SystemTool — uses Node's built-in `os` module for everything except
 * battery status, which Node has no built-in API for. Battery uses a
 * Windows WMIC/PowerShell query so no extra npm package is required.
 *
 * Actions: current_time, system_info, battery, network
 */
export class SystemTool implements Tool {
  name = "system";

  private ok(message: string, data?: unknown): ToolResult {
    return { success: true, message, data };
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
        case "current_time":
          return this.currentTime();

        case "system_info":
          return this.systemInfo();

        case "battery":
          return await this.battery();

        case "network":
          return this.network();

        default:
          return this.fail(`Unknown system action: ${action}`);
      }
    } catch (err: any) {
      return this.fail(`SystemTool error during "${action}": ${err.message}`);
    }
  }

  private currentTime(): ToolResult {
    const now = new Date();
    return this.ok("Current time retrieved", {
      iso: now.toISOString(),
      local: now.toString(),
      timestamp: now.getTime(),
    });
  }

  private systemInfo(): ToolResult {
    return this.ok("System info retrieved", {
      platform: os.platform(),
      arch: os.arch(),
      release: os.release(),
      hostname: os.hostname(),
      totalMemoryMB: Math.round(os.totalmem() / 1024 / 1024),
      freeMemoryMB: Math.round(os.freemem() / 1024 / 1024),
      cpuModel: os.cpus()[0]?.model,
      cpuCores: os.cpus().length,
      uptimeSeconds: os.uptime(),
    });
  }

  private async battery(): Promise<ToolResult> {
    try {
      const { stdout } = await execAsync(
        `powershell -Command "(Get-WmiObject -Class Win32_Battery).EstimatedChargeRemaining"`
      );
      const percent = parseInt(stdout.trim(), 10);
      if (isNaN(percent)) {
        return this.ok("No battery detected (likely a desktop PC)", {
          percent: null,
        });
      }
      return this.ok("Battery status retrieved", { percent });
    } catch {
      return this.ok("Battery status unavailable on this system", {
        percent: null,
      });
    }
  }

  private network(): ToolResult {
    const interfaces = os.networkInterfaces();
    const summary = Object.entries(interfaces).map(([name, addrs]) => ({
      name,
      addresses: (addrs ?? [])
        .filter(a => !a.internal)
        .map(a => ({ address: a.address, family: a.family })),
    }));
    return this.ok("Network interfaces retrieved", summary);
  }
}
