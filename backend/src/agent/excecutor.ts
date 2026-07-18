import { PlanStep } from "../types/plan.js";
import { ToolRegistry } from "../tools/toolRegistry.js";

export interface ExecutionResult {
  success: boolean;
  completedSteps: string[];
}

export class Executor {
  private registry: ToolRegistry;

  constructor() {
    this.registry = new ToolRegistry();
  }

  async execute(plan: PlanStep[]): Promise<ExecutionResult> {
    console.log("=================================");
    console.log("⚙️ Executor Started");
    console.log("=================================");

    const completedSteps: string[] = [];

    for (const step of plan) {
      console.log(`Executing Step ${step.id}`);

      step.status = "running";

      const tool = this.registry.getTool(step.tool);

      if (!tool) {
        console.log(`❌ Tool "${step.tool}" not found`);
        step.status = "failed";
        continue;
      }

      // DEBUG LOGS
      console.log("=================================");
      console.log("DEBUG STEP:", step);
      console.log("DEBUG ACTION:", step.action);
      console.log("DEBUG PARAMETERS:", step.parameters);
      console.log("=================================");

      const result = await tool.execute(step.action, step.parameters);

      console.log("TOOL RESULT:", result);

      if (result.success) {
        step.status = "completed";
      } else {
        step.status = "failed";
      }

      completedSteps.push(step.action);
    }

    console.log("=================================");
    console.log("✅ Execution Finished");
    console.log("=================================");

    return {
      success: true,
      completedSteps,
    };
  }
}
