
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

export async function scanWebsite(url) {
  let browser;
  let context;

  try {
    // 1. Validate URL
    if (typeof url !== "string" || !url.trim()) {
      throw new Error("Please provide a valid website URL.");
    }

    const parsedUrl = new URL(url.trim());

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Only HTTP and HTTPS URLs are supported.");
    }

    // 2. Launch Chromium
    browser = await chromium.launch({
      headless: true,
    });

    // 3. Create browser context
    context = await browser.newContext({
      viewport: {
        width: 1365,
        height: 900,
      },
      acceptDownloads: false,
      serviceWorkers: "block",
    });

    // 4. Create page from context
    const page = await context.newPage();

    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(15000);

    console.log("Browser context created:", !!context);
    console.log("Page created:", !!page);
    console.log(
      "Page belongs to context:",
      page.context() === context
    );

    // 5. Open website
    await page.goto(parsedUrl.toString(), {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });

    // Allow page content to settle
    await page.waitForTimeout(1000);

    // 6. Get page title
    const pageTitle = await page.title().catch(() => "Untitled");

    // 7. Run axe accessibility scan
    const axe = new AxeBuilder({ page });

    const results = await axe
      .withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
        "wcag22aa",
        "best-practice",
      ])
      .analyze();

    // 8. Format accessibility violations
    const issues = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact || "moderate",
      help: violation.help,
      description: violation.description,
      helpUrl: violation.helpUrl,
      tags: violation.tags,
      count: violation.nodes.length,

      nodes: violation.nodes.slice(0, 8).map((node) => ({
        target: node.target,
        html: node.html,
        failureSummary: node.failureSummary || "",
      })),
    }));

    // 9. Calculate affected elements
    const affectedElements = issues.reduce(
      (sum, issue) => sum + issue.count,
      0
    );

    // 10. Calculate estimated accessibility score
    const weights = {
      critical: 4,
      serious: 3,
      moderate: 2,
      minor: 1,
    };

    const weightedViolations = issues.reduce(
      (sum, issue) =>
        sum +
        issue.count * (weights[issue.impact] || 2),
      0
    );

    const score = Math.max(
      0,
      Math.min(100, Math.round(100 - weightedViolations * 2))
    );

    // 11. Return scan report
    return {
      url: parsedUrl.toString(),
      pageTitle,
      scannedAt: new Date().toISOString(),
      score,

      summary: {
        violationTypes: issues.length,
        affectedElements,
        passes: results.passes.length,
        incomplete: results.incomplete.length,
        inapplicable: results.inapplicable.length,
      },

      issues,
    };

  } catch (error) {
    console.error("Scanner error:", error);

    throw new Error(`Scan failed: ${error.message}`);

  } finally {
    // 12. Close context first
    if (context) {
      await context.close().catch((error) => {
        console.error("Context close error:", error.message);
      });
    }

    // 13. Close browser
    if (browser) {
      await browser.close().catch((error) => {
        console.error("Browser close error:", error.message);
      });
    }
  }
}
