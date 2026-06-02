# screenshot-cli

A small command-line tool that captures consistent, retina-quality screenshots of one or more live sites — built on Playwright and headless Chromium.

## Features

- **Batch capture** — pass any number of URLs as arguments and each is shot in sequence with one shared browser instance.
- **Consistent framing** — fixed viewport size and device scale factor across every URL, so a set of project screenshots looks uniform (the point of the tool).
- **Retina output** — defaults to a 2× device scale factor for crisp images on high-DPI displays and GitHub's rendering.
- **Light or dark theme** — emulates `prefers-color-scheme` so you can capture either theme without touching the target site.
- **Animation-aware** — configurable post-load wait and `wait-until` strategy let scroll/entrance animations settle before the shot.
- **Auto-named files** — output filenames are derived from each URL's host and path; PNG or JPEG with adjustable quality.

## Tech stack

Node.js · Playwright · Chromium · ES modules · `node:util` parseArgs

## Running locally

```bash
git clone https://github.com/shaandre96/screenshot-cli.git
cd screenshot-cli
npm install                       # also downloads the Chromium browser
node bin/screenshot.js https://andresha.dev
```

Install it globally to use the `screenshot-cli` command anywhere:

```bash
npm install -g .
screenshot-cli https://andresha.dev https://example.com -o docs
```

### Usage

```
screenshot-cli <url> [url...] [options]

  -o, --out <dir>        Output directory (default: ./screenshots)
  -w, --width <px>       Viewport width (default: 1440)
  -h, --height <px>      Viewport height (default: 900)
  -s, --scale <n>        Device scale factor / retina (default: 2)
  -t, --theme <mode>     light | dark (default: light)
      --full-page        Capture the full scrollable page
      --wait <ms>        Extra wait after load, for animations (default: 1500)
      --wait-until <e>   load | domcontentloaded | networkidle (default: networkidle)
  -f, --format <fmt>     png | jpeg (default: png)
  -q, --quality <n>      JPEG quality 1-100 (default: 90)
      --help             Show help
```

Examples:

```bash
# Single site, dark theme, into docs/
screenshot-cli https://andresha.dev --theme dark -o docs

# Several project sites at a uniform size
screenshot-cli https://a.dev https://b.dev https://c.dev -w 1280 -h 800

# Full-page JPEG
screenshot-cli https://andresha.dev --full-page -f jpeg -q 85
```

## Notes

Built to generate the consistent `docs/screenshot.png` images used across a set of portfolio project repositories, where the value is uniform framing rather than one-off manual captures.
