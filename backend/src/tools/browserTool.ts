import { Tool, ToolResult } from "./tool.js";
import { ExecutionContext } from "../memory/memory.js";
import puppeteer, { Browser, Page } from "puppeteer";

/**
 * BrowserTool — requires puppeteer. Install with:
 *   npm install puppeteer
 *
 * Browser/page state is STATIC (shared across all instances of this class),
 * not per-instance. This is required because ToolRegistry (and therefore
 * BrowserTool) is recreated fresh on every /api/execute request — without
 * static state, every request would think no browser was open and try to
 * launch a new one, even while a real Chrome process from a prior request
 * was still alive.
 *
 * Uses a DEDICATED, isolated Chrome profile (not the user's real everyday
 * profile). This is intentional: pointing Puppeteer at a real, actively-used
 * Chrome profile causes Chrome's built-in singleton behavior to silently
 * forward "new window" requests into whatever Chrome instance already owns
 * that profile (including the user's normal browsing Chrome) instead of
 * giving Puppeteer a controllable instance — which produces exactly the
 * "keeps opening windows I can't stop" symptom. An isolated profile that
 * nothing else touches avoids this conflict entirely. Logins/bookmarks
 * won't be shared with the user's main Chrome — sign in once inside the
 * automated window and it persists there across future runs.
 *
 * Actions: open_browser, close_browser, new_tab, close_tab, go_to_url,
 * back, forward, refresh, search_google, click, type, scroll, download,
 * upload, screenshot, read_page
 */
export class BrowserTool implements Tool {
  name = "browser";

  private static browser: Browser | null = null;
  private static pages: Map<string, Page> = new Map();
  private static activeTabId: string | null = null;
  private static tabCounter = 0;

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

  private getActivePage(): Page | null {
    if (!BrowserTool.activeTabId) return null;
    return BrowserTool.pages.get(BrowserTool.activeTabId) ?? null;
  }

  private normalizeUrl(url: string): string {
    if (!url) return url;
    return /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(url) ? url : `https://${url}`;
  }

  async execute(
    action: string,
    parameters: Record<string, unknown>,
    context?: ExecutionContext
  ): Promise<ToolResult> {
    try {
      switch (action) {
        case "open_browser":
          return await this.openBrowser();

        case "close_browser":
          return await this.closeBrowser();

        case "new_tab":
          return await this.newTab(parameters.url as string | undefined);

        case "close_tab":
          return await this.closeTab(parameters.tabId as string | undefined);

        case "go_to_url":
          return await this.goToUrl(parameters.url as string);

        case "back":
          return await this.navHistory("back");

        case "forward":
          return await this.navHistory("forward");

        case "refresh":
          return await this.refresh();

        case "search_google":
          return await this.goToUrl(
            `https://www.google.com/search?q=${encodeURIComponent(
              parameters.query as string
            )}`
          );

        case "click":
          return await this.click(parameters.selector as string);

        case "type":
          return await this.type(
            parameters.selector as string,
            parameters.text as string
          );

        case "scroll":
          return await this.scroll(
            (parameters.x as number) ?? 0,
            (parameters.y as number) ?? 500
          );

        case "download":
          return this.fail(
            "download requires a configured download path via page._client and is not yet implemented"
          );

        case "upload":
          return await this.upload(
            parameters.selector as string,
            parameters.filePath as string
          );

        case "screenshot":
          return await this.screenshot(parameters.path as string | undefined);

        case "read_page":
          return await this.readPage();

        default:
          return this.fail(`Unknown browser action: ${action}`);
      }
    } catch (err: any) {
      return this.fail(`BrowserTool error during "${action}": ${err.message}`);
    }
  }

  private async openBrowser(): Promise<ToolResult> {
    if (BrowserTool.browser) {
      return this.ok("Browser already open (reused existing instance)");
    }

    try {
      BrowserTool.browser = await puppeteer.launch({
        headless: false,
        channel: "chrome",
        userDataDir: "C:\\Users\\ashwin\\AgentOSBrowserProfile",
        defaultViewport: null, // let the page use the real window size instead
        // of Puppeteer's default 800x600 viewport —
        // required alongside --start-maximized, otherwise
        // the window itself maximizes but the page
        // content stays clamped small (what you saw)
        ignoreDefaultArgs: ["--enable-automation"],
        args: [
          "--disable-blink-features=AutomationControlled",
          "--start-maximized",
        ],
      });
    } catch (err: any) {
      return this.fail(`Failed to launch browser: ${err.message}`);
    }

    // If the browser process closes unexpectedly (e.g. user closes the
    // last window), clear our static reference so the next open_browser
    // call launches fresh instead of thinking a dead browser is alive.
    BrowserTool.browser.on("disconnected", () => {
      BrowserTool.browser = null;
      BrowserTool.pages.clear();
      BrowserTool.activeTabId = null;
    });

    return this.ok("Browser opened", undefined, { openedBrowser: true });
  }

  private async closeBrowser(): Promise<ToolResult> {
    if (!BrowserTool.browser) return this.fail("No browser is open");
    await BrowserTool.browser.close();
    BrowserTool.browser = null;
    BrowserTool.pages.clear();
    BrowserTool.activeTabId = null;
    return this.ok("Browser closed", undefined, { openedBrowser: false });
  }

  private async newTab(url?: string): Promise<ToolResult> {
    if (!BrowserTool.browser) {
      const opened = await this.openBrowser();
      if (!opened.success) return opened;
    }
    const page = await BrowserTool.browser!.newPage();

    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => undefined });
    });
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    );

    const tabId = `tab_${++BrowserTool.tabCounter}`;
    BrowserTool.pages.set(tabId, page);
    BrowserTool.activeTabId = tabId;

    if (url) {
      await page.goto(this.normalizeUrl(url), {
        waitUntil: "domcontentloaded",
      });
    }

    return this.ok(
      `New tab opened (${tabId})`,
      { tabId },
      { openedTabs: [tabId] }
    );
  }

  private async closeTab(tabId?: string): Promise<ToolResult> {
    const id = tabId ?? BrowserTool.activeTabId;
    if (!id || !BrowserTool.pages.has(id)) return this.fail("Tab not found");
    await BrowserTool.pages.get(id)!.close();
    BrowserTool.pages.delete(id);
    if (BrowserTool.activeTabId === id) {
      BrowserTool.activeTabId = [...BrowserTool.pages.keys()][0] ?? null;
    }
    return this.ok(`Tab ${id} closed`);
  }

  private async goToUrl(url: string): Promise<ToolResult> {
    let page = this.getActivePage();
    if (!page) {
      const created = await this.newTab();
      if (!created.success) return created;
      page = this.getActivePage();
    }
    const target = this.normalizeUrl(url);
    await page!.goto(target, { waitUntil: "domcontentloaded" });
    return this.ok(`Navigated to ${target}`, { url: target });
  }

  private async navHistory(direction: "back" | "forward"): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    direction === "back" ? await page.goBack() : await page.goForward();
    return this.ok(`Navigated ${direction}`);
  }

  private async refresh(): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    await page.reload();
    return this.ok("Page refreshed");
  }

  private async click(selector: string): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    await page.waitForSelector(selector, { timeout: 10000 });
    await page.click(selector);
    return this.ok(`Clicked ${selector}`);
  }

  private async type(selector: string, text: string): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    await page.waitForSelector(selector, { timeout: 10000 });
    await page.type(selector, text);
    return this.ok(`Typed into ${selector}`);
  }

  private async scroll(x: number, y: number): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    await page.evaluate((sx, sy) => window.scrollBy(sx, sy), x, y);
    return this.ok(`Scrolled by (${x}, ${y})`);
  }

  private async upload(
    selector: string,
    filePath: string
  ): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    const input = await page.waitForSelector(selector, { timeout: 10000 });
    // @ts-ignore - uploadFile exists on ElementHandle<HTMLInputElement>
    await input!.uploadFile(filePath);
    return this.ok(`Uploaded ${filePath} via ${selector}`);
  }

  private async screenshot(path?: string): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    const outPath = path ?? `screenshot_${Date.now()}.png`;
    await page.screenshot({ path: outPath as `${string}.png` });
    return this.ok(
      `Screenshot saved to ${outPath}`,
      { path: outPath },
      { createdFiles: [outPath] }
    );
  }

  private async readPage(): Promise<ToolResult> {
    const page = this.getActivePage();
    if (!page) return this.fail("No active tab");
    const text = await page.evaluate(() => document.body.innerText);
    return this.ok("Page content read", { text: text.slice(0, 5000) });
  }
}
