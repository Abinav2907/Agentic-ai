/**
 * Standalone tool tester — bypasses Planner/Groq entirely so you can
 * verify each Tool's SAFE, non-destructive actions work correctly
 * without spending any LLM credits.
 *
 * Run with:  npx tsx src/test-tools.ts
 * (or ts-node src/test-tools.ts, whichever this project already uses)
 *
 * This only runs READ-ONLY / non-destructive actions on purpose.
 * Test create_file, delete_file, open_browser, etc. manually and
 * individually AFTER these pass — see the comments at the bottom.
 */

import { ToolRegistry } from "./tools/toolRegistry.js";

const registry = new ToolRegistry();

interface TestCase {
  tool: string;
  action: string;
  parameters: Record<string, unknown>;
}

// Only safe, read-only, non-destructive actions.
const tests: TestCase[] = [
  // --- SystemTool ---
  { tool: "system", action: "current_time", parameters: {} },
  { tool: "system", action: "system_info", parameters: {} },
  { tool: "system", action: "battery", parameters: {} },
  { tool: "system", action: "network", parameters: {} },

  // --- ClipboardTool ---
  {
    tool: "clipboard",
    action: "copy",
    parameters: { text: "AgentOS test string" },
  },
  { tool: "clipboard", action: "paste", parameters: {} },

  // --- FileTool (read-only) ---
  { tool: "filesystem", action: "read_directory", parameters: { path: "." } },

  // --- BrowserTool, ApplicationTool skipped here on purpose ---
  // Opening a real browser/app window during an automated test loop is
  // disruptive — test those manually, see notes at the bottom of this file.
];

async function runTests() {
  console.log("=================================");
  console.log("🧪 Running safe tool tests");
  console.log("=================================\n");

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const tool = registry.getTool(test.tool);

    if (!tool) {
      console.log(`❌ [${test.tool}] Tool not found in registry\n`);
      failed++;
      continue;
    }

    try {
      const result = await tool.execute(test.action, test.parameters);
      const icon = result.success ? "✅" : "❌";
      console.log(`${icon} [${test.tool}.${test.action}]`);
      console.log(`   message: ${result.message}`);
      if (result.data !== undefined) {
        console.log(`   data:`, result.data);
      }
      console.log("");

      result.success ? passed++ : failed++;
    } catch (err: any) {
      console.log(`❌ [${test.tool}.${test.action}] threw an exception`);
      console.log(`   error: ${err.message}\n`);
      failed++;
    }
  }

  console.log("=================================");
  console.log(
    `Results: ${passed} passed, ${failed} failed (of ${tests.length})`
  );
  console.log("=================================\n");

  console.log("NOT tested automatically (test these manually, one at a time):");
  console.log(
    "  - filesystem: create_file, write_file, delete_file, create_directory, etc."
  );
  console.log(
    "    (these modify your actual disk — verify the file/folder appears where expected)"
  );
  console.log("  - browser: open_browser, go_to_url, etc.");
  console.log(
    "    (requires: npm install puppeteer — will open a real browser window)"
  );
  console.log(
    "  - application: open_application, close_application, focus/minimize/maximize_window"
  );
  console.log(
    "    (will actually open/close/move real windows on your machine)"
  );
  console.log(
    "  - clipboard.cut (pairs with a file delete — test the pairing manually)"
  );
  console.log(
    "\nTo test one manually, add a single test case to the `tests` array above,"
  );
  console.log(
    "or call registry.getTool(name).execute(action, params) directly in a REPL."
  );
}

runTests();
