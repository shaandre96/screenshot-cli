import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { chromium } from "playwright";

/**
 * Derive a filesystem-safe filename from a URL, e.g.
 * https://andresha.dev/work -> andresha-dev-work.png
 */
export function filenameForUrl(url, format = "png") {
  const { hostname, pathname } = new URL(url);
  const path = pathname.replace(/\/+$/, "").replace(/\//g, "-");
  const slug = `${hostname}${path}`
    .replace(/[^a-zA-Z0-9.-]/g, "-")
    .replace(/\.+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `${slug || "screenshot"}.${format}`;
}

/**
 * Capture a single URL to a file. Returns the absolute output path.
 */
export async function captureUrl(browser, url, options) {
  const {
    width,
    height,
    scale,
    theme,
    fullPage,
    waitMs,
    waitUntil,
    outDir,
    format,
    quality,
  } = options;

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale,
    colorScheme: theme === "dark" ? "dark" : "light",
  });
  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil, timeout: 60_000 });
    if (waitMs > 0) await page.waitForTimeout(waitMs);

    const outPath = join(outDir, filenameForUrl(url, format));
    await mkdir(dirname(outPath), { recursive: true });

    await page.screenshot({
      path: outPath,
      fullPage,
      type: format,
      ...(format === "jpeg" ? { quality } : {}),
    });

    return outPath;
  } finally {
    await context.close();
  }
}

/**
 * Capture every URL in sequence with one shared browser instance.
 * Returns an array of { url, path } | { url, error }.
 */
export async function captureAll(urls, options) {
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const url of urls) {
      try {
        const path = await captureUrl(browser, url, options);
        results.push({ url, path });
      } catch (error) {
        results.push({ url, error: error.message });
      }
    }
  } finally {
    await browser.close();
  }
  return results;
}
