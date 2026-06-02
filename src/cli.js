import { parseArgs } from "node:util";

const HELP = `screenshot-cli — capture screenshots of one or more live sites

Usage:
  screenshot-cli <url> [url...] [options]

Options:
  -o, --out <dir>        Output directory (default: ./screenshots)
  -w, --width <px>       Viewport width (default: 1440)
  -h, --height <px>      Viewport height (default: 900)
  -s, --scale <n>        Device scale factor / retina (default: 2)
  -t, --theme <mode>     Colour scheme: light | dark (default: light)
      --full-page        Capture the full scrollable page, not just the viewport
      --wait <ms>        Extra wait after load, for animations (default: 1500)
      --wait-until <e>   load | domcontentloaded | networkidle (default: networkidle)
  -f, --format <fmt>     png | jpeg (default: png)
  -q, --quality <n>      JPEG quality 1-100 (default: 90, ignored for png)
      --help             Show this help

Examples:
  screenshot-cli https://andresha.dev
  screenshot-cli https://a.dev https://b.dev -o docs --theme dark
  screenshot-cli https://a.dev --full-page -w 1280 -h 800
`;

export function parseCli(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      out: { type: "string", short: "o" },
      width: { type: "string", short: "w" },
      height: { type: "string", short: "h" },
      scale: { type: "string", short: "s" },
      theme: { type: "string", short: "t" },
      "full-page": { type: "boolean" },
      wait: { type: "string" },
      "wait-until": { type: "string" },
      format: { type: "string", short: "f" },
      quality: { type: "string", short: "q" },
      help: { type: "boolean" },
    },
  });

  if (values.help) return { help: HELP };

  if (positionals.length === 0) {
    return { error: "No URLs provided.\n\n" + HELP };
  }

  const urls = [];
  for (const raw of positionals) {
    const url = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
    try {
      new URL(url);
      urls.push(url);
    } catch {
      return { error: `Invalid URL: ${raw}` };
    }
  }

  const theme = values.theme ?? "light";
  if (theme !== "light" && theme !== "dark") {
    return { error: `Invalid --theme: ${theme} (expected "light" or "dark")` };
  }

  const format = values.format ?? "png";
  if (format !== "png" && format !== "jpeg") {
    return { error: `Invalid --format: ${format} (expected "png" or "jpeg")` };
  }

  const waitUntil = values["wait-until"] ?? "networkidle";
  const validWaits = ["load", "domcontentloaded", "networkidle"];
  if (!validWaits.includes(waitUntil)) {
    return { error: `Invalid --wait-until: ${waitUntil} (expected ${validWaits.join(", ")})` };
  }

  const num = (v, fallback) => {
    if (v === undefined) return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  return {
    urls,
    options: {
      outDir: values.out ?? "./screenshots",
      width: num(values.width, 1440),
      height: num(values.height, 900),
      scale: num(values.scale, 2),
      theme,
      fullPage: values["full-page"] ?? false,
      waitMs: num(values.wait, 1500),
      waitUntil,
      format,
      quality: num(values.quality, 90),
    },
  };
}
