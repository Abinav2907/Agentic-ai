export interface ExecutionHistoryEntry {
  stepId: string;
  tool: string;
  action: string;
  success: boolean;
  message: string;
  timestamp: number;
}

/**
 * ExecutionContext — shared mutable state passed through every step of a plan.
 * Every tool can read from and write to this via the optional third
 * argument on Tool.execute(action, parameters, context).
 */
export class ExecutionContext {
  createdFiles: string[] = [];
  createdFolders: string[] = [];
  openedBrowser: boolean = false;
  openedTabs: string[] = [];
  selectedFiles: string[] = [];
  terminalOutputs: string[] = [];
  variables: Record<string, unknown> = {};
  temporaryData: Record<string, unknown> = {};
  toolOutputs: Record<string, unknown> = {};
  executionHistory: ExecutionHistoryEntry[] = [];

  addCreatedFile(path: string) {
    this.createdFiles.push(path);
  }

  addCreatedFolder(path: string) {
    this.createdFolders.push(path);
  }

  addTerminalOutput(output: string) {
    this.terminalOutputs.push(output);
  }

  setVariable(key: string, value: unknown) {
    this.variables[key] = value;
  }

  getVariable(key: string): unknown {
    return this.variables[key];
  }

  setToolOutput(stepId: string, output: unknown) {
    this.toolOutputs[stepId] = output;
  }

  getToolOutput(stepId: string): unknown {
    return this.toolOutputs[stepId];
  }

  logHistory(entry: ExecutionHistoryEntry) {
    this.executionHistory.push(entry);
  }

  /**
   * Merge a tool's declared contextUpdates (from ToolResult.contextUpdates)
   * into this context. Called by the Executor after every step.
   */
  applyUpdates(updates: Record<string, unknown> | undefined) {
    if (!updates) return;

    if (Array.isArray(updates.createdFiles)) {
      this.createdFiles.push(...(updates.createdFiles as string[]));
    }
    if (Array.isArray(updates.createdFolders)) {
      this.createdFolders.push(...(updates.createdFolders as string[]));
    }
    if (typeof updates.openedBrowser === "boolean") {
      this.openedBrowser = updates.openedBrowser;
    }
    if (Array.isArray(updates.openedTabs)) {
      this.openedTabs.push(...(updates.openedTabs as string[]));
    }
    if (Array.isArray(updates.selectedFiles)) {
      this.selectedFiles.push(...(updates.selectedFiles as string[]));
    }
    if (Array.isArray(updates.terminalOutputs)) {
      this.terminalOutputs.push(...(updates.terminalOutputs as string[]));
    }
    if (updates.variables && typeof updates.variables === "object") {
      Object.assign(this.variables, updates.variables);
    }
    if (updates.temporaryData && typeof updates.temporaryData === "object") {
      Object.assign(this.temporaryData, updates.temporaryData);
    }
  }

  /** Returns a plain-object snapshot, useful for sending to the frontend. */
  snapshot() {
    return {
      createdFiles: this.createdFiles,
      createdFolders: this.createdFolders,
      openedBrowser: this.openedBrowser,
      openedTabs: this.openedTabs,
      selectedFiles: this.selectedFiles,
      terminalOutputs: this.terminalOutputs,
      variables: this.variables,
      temporaryData: this.temporaryData,
      toolOutputs: this.toolOutputs,
      executionHistory: this.executionHistory,
    };
  }
}
