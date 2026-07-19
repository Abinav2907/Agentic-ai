export type ToolName =
  | "filesystem"
  | "terminal"
  | "browser"
  | "application"
  | "clipboard"
  | "system";

export type StepStatus = "pending" | "running" | "completed" | "failed";

export interface PlanStep {
  id: number;

  tool: ToolName;

  action: string;

  parameters: Record<string, unknown>;

  status: StepStatus;
}
