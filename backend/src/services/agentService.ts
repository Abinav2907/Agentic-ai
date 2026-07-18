import { Planner } from "../agent/planner.js";
import { Executor } from "../agent/excecutor.js";
import { PlanStep } from "../types/plan.js";

export interface AgentResponse {
  success: boolean;
  message: string;
  prompt: string;
  timestamp: string;
  plan: PlanStep[];
  execution: {
    success: boolean;
    completedSteps: string[];
  };
}

export class AgentService {
  private planner: Planner;
  private executor: Executor;

  constructor() {
    this.planner = new Planner();
    this.executor = new Executor();
  }

  async execute(prompt: string): Promise<AgentResponse> {
    console.log("=================================");
    console.log("🤖 Agent Service Started");
    console.log("📩 Prompt:", prompt);
    console.log("=================================");

    // Generate execution plan
    const plan = await this.planner.createPlan(prompt);

    console.log("🧠 Generated Plan");
    console.table(plan);

    // Execute plan
    const execution = await this.executor.execute(plan);

    console.log("⚙️ Execution Result");
    console.log(execution);

    return {
      success: true,
      message: "Task processed successfully.",
      prompt,
      timestamp: new Date().toISOString(),
      plan,
      execution,
    };
  }
}
