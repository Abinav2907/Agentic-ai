import { PlanStep } from "../types/plan.js";
import { ToolRegistry } from "../tools/toolRegistry.js";
import { ExecutionContext } from "../memory/memory.js";

export interface ExecutionResult {
  success: boolean;
  completedSteps: string[];
  context: ReturnType<ExecutionContext["snapshot"]>;
}

const MAX_RETRIES = 2;

// Failure messages matching this pattern are treated as deterministic —
// retrying with the same input will fail the same way every time, so we
// don't retry them. This matters especially for tools like application/
// browser whose execute() can trigger a real launch attempt as a side
// effect even on the way to failing — retrying those blindly re-triggers
// the launch each time, which is what caused windows/processes to keep
// firing on a bad name/path instead of failing once and stopping.
const NON_RETRYABLE_PATTERN =
  /not found|does not exist|already exists|invalid|unknown (tool|action)|enoent|eexist/i;

export class Executor {
  private registry: ToolRegistry;

  constructor() {
    this.registry = new ToolRegistry();
  }

  async execute(plan: PlanStep[]): Promise<ExecutionResult> {
    console.log("=================================");
    console.log("⚙️ Executor Started");
    console.log("=================================");

    const context = new ExecutionContext();
    const completedSteps: string[] = [];

    for (const step of plan) {
      console.log(`Executing Step ${step.id}`);
      step.status = "running";

      const tool = this.registry.getTool(step.tool);

      if (!tool) {
        console.log(`❌ Tool "${step.tool}" not found`);
        step.status = "failed";
        context.logHistory({
          stepId: String(step.id),
          tool: step.tool,
          action: step.action,
          success: false,
          message: `Tool "${step.tool}" not found`,
          timestamp: Date.now(),
        });
        // Unknown tool is treated as critical — we can't proceed with this step at all.
        const isCritical = Boolean((step as any).critical);
        if (isCritical) break;
        continue;
      }

      console.log("=================================");
      console.log("DEBUG STEP:", step);
      console.log("DEBUG ACTION:", step.action);
      console.log("DEBUG PARAMETERS:", step.parameters);
      console.log("=================================");

      let attempt = 0;
      let result;

      while (attempt <= MAX_RETRIES) {
        result = await tool.execute(step.action, step.parameters, context);

        if (result.success) break;

        const nonRetryable = NON_RETRYABLE_PATTERN.test(result.message);
        if (nonRetryable) {
          console.log(
            `⛔ Step ${step.id} failed with a non-retryable error — not retrying: ${result.message}`
          );
          break;
        }

        attempt++;
        if (attempt <= MAX_RETRIES) {
          console.log(
            `⚠️ Step ${step.id} failed (attempt ${attempt}/${MAX_RETRIES}), retrying...`
          );
        }
      }

      console.log("TOOL RESULT:", result);

      if (result!.success) {
        step.status = "completed";
        context.setToolOutput(String(step.id), result!.data);
        context.applyUpdates(result!.contextUpdates);
      } else {
        step.status = "failed";
      }

      context.logHistory({
        stepId: String(step.id),
        tool: step.tool,
        action: step.action,
        success: result!.success,
        message: result!.message,
        timestamp: Date.now(),
      });

      completedSteps.push(step.action);

      // Stop the whole plan only if this step was marked critical and it failed.
      if (!result!.success && (step as any).critical) {
        console.log(`🛑 Critical step ${step.id} failed — stopping execution.`);
        break;
      }
    }

    console.log("=================================");
    console.log("✅ Execution Finished");
    console.log("=================================");

    return {
      success: true,
      completedSteps,
      context: context.snapshot(),
    };
  }
}
