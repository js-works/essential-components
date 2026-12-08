// -------------------------------------------------------------------
// Lines of the library (`npm run loc`), by area: its code, its CSS (the stylesheets in
// `css`…`` template literals, see internal/css.ts), its comments and empty lines. The
// tests and the demo in one line each.
// -------------------------------------------------------------------

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MAIN_DIR = join(PACKAGE_DIR, "src/main");

// The areas of `src/main`, the first matching prefix wins.
const AREAS: readonly (readonly [string, string])[] = [
  ["api/", "API types"],
  ["dialogs/controller/", "Controller"],
  ["dialogs/element/styles.ts", "Element: styles"],
  ["dialogs/element/", "Element"],
  ["bindings/dom/", "Adapter: DOM"],
  ["bindings/lit/", "Adapter: Lit"],
  ["bindings/react/", "Adapter: React"],
  ["", "Other"],
];

interface Count {
  code: number;
  css: number;
  comment: number;
  empty: number;
}

function filesOf(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(ts|tsx|css)$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

// By line. A line that opens or closes a stylesheet counts as code; the lines between them
// as CSS (its comments as comments). A `.css` file is CSS throughout.
function count(file: string): Count {
  const result: Count = { code: 0, css: 0, comment: 0, empty: 0 };
  let inCss = file.endsWith(".css");
  const cssFile = inCss;
  let inComment = false;

  for (const line of readFileSync(file, "utf8").split("\n")) {
    const text = line.trim();

    if (inComment) {
      result.comment++;
      inComment = !text.includes("*/");
      continue;
    }

    if (text === "") {
      result.empty++;
      continue;
    }

    if (inCss && !cssFile && text.startsWith("`")) {
      result.code++;
      inCss = false;
      continue;
    }

    if (text.startsWith("/*") || (text.startsWith("//") && !inCss) || (text.startsWith("*") && !inCss)) {
      result.comment++;
      inComment = text.startsWith("/*") && !text.includes("*/");
      continue;
    }

    if (inCss) {
      result.css++;
      continue;
    }

    result.code++;
    // A stylesheet opens at the end of the line (`css\``) and goes on below it.
    if (/\bcss`\s*$/.test(text)) {
      inCss = true;
    }
  }

  return result;
}

function add(sum: Count, more: Count): void {
  sum.code += more.code;
  sum.css += more.css;
  sum.comment += more.comment;
  sum.empty += more.empty;
}

function zero(): Count {
  return { code: 0, css: 0, comment: 0, empty: 0 };
}

function sumOf(files: string[]): Count {
  const sum = zero();
  for (const file of files) {
    add(sum, count(file));
  }
  return sum;
}

const byArea = new Map<string, Count & { files: number }>(AREAS.map(([, name]) => [name, { ...zero(), files: 0 }]));

for (const file of filesOf(MAIN_DIR)) {
  const path = relative(MAIN_DIR, file);
  const [, name] = AREAS.find(([prefix]) => path.startsWith(prefix))!;
  const area = byArea.get(name)!;
  add(area, count(file));
  area.files++;
}

const total = zero();
for (const area of byArea.values()) {
  add(total, area);
}

const pad = (value: string | number, width: number): string => String(value).padStart(width);
const row = (name: string, c: Count, files: number | string): string =>
  `${name.padEnd(18)}${pad(c.code, 7)}${pad(c.css, 7)}${pad(c.comment, 9)}${pad(c.empty, 7)}${pad(files, 7)}`;
const rule = "-".repeat(55);

console.log(`${"src/main".padEnd(18)}${pad("Code", 7)}${pad("CSS", 7)}${pad("Comment", 9)}${pad("Empty", 7)}${pad("Files", 7)}`);
console.log(rule);
for (const [name, area] of byArea) {
  console.log(row(name, area, area.files));
}
console.log(rule);
console.log(row("Total", total, [...byArea.values()].reduce((sum, area) => sum + area.files, 0)));
console.log();

for (const dir of ["src/test", "src/demo"]) {
  const files = filesOf(join(PACKAGE_DIR, dir));
  console.log(row(dir, sumOf(files), files.length));
}
