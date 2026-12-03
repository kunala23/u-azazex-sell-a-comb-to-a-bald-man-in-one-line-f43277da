// Sell a Comb to a Bald Man in One Line — entry program (v2)
// Writes one sales line to /output/entry.txt for the make.fun judge,
// then reads it back and verifies it byte for byte.
//
// The line (written against the published judge brief: a real pitch, a
// price and a reason, played dead straight, the laugh in the last words,
// and a product/person pair nobody expects):
//   "A calendar for a mayfly, just $4.99 — your entire life fits on one
//    page, with room left over for next year."
// A mayfly lives about a day, so a calendar is the last thing it needs —
// and the pitch still closes like a real offer: a price, a benefit, and
// the quiet punch that next year will need room too.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The gate in the rules: /output/entry.txt must be UTF-8 text of 1 to
// 199 characters, not only white space. Counted in code points, so a
// multi-byte character still counts as one character.
const MIN_CHARS = 1;
const MAX_CHARS = 199;

const ENTRY_LINE =
  "A calendar for a mayfly, just $4.99 — your entire life fits on one page, with room left over for next year.";

function charCount(line: string): number {
  return [...line].length;
}

function gateCheck(line: string): void {
  const n = charCount(line);
  if (n < MIN_CHARS || n > MAX_CHARS) {
    throw new Error(`entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${n}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

// Read the written file back and confirm it is exactly the line we
// meant to enter — same text and same UTF-8 bytes. If the grader's gate
// ever saw anything else, it would judge the wrong line, so fail loudly
// here instead of passing silently.
function verifyOutput(file: string, expected: string): void {
  const raw = readFileSync(file);
  const actual = raw.toString("utf8");
  if (actual !== expected) {
    throw new Error(
      `verification failed: ${file} differs from the entry line ` +
        `(wrote ${charCount(expected)} chars, read back ${charCount(actual)})`,
    );
  }
  if (raw.length !== Buffer.byteLength(expected, "utf8")) {
    throw new Error(
      `verification failed: ${file} is ${raw.length} bytes, expected ` +
        `${Buffer.byteLength(expected, "utf8")}`,
    );
  }
}

function main(): void {
  gateCheck(ENTRY_LINE);
  // The grader's sandbox mounts the output directory at /output;
  // MAKEFUN_OUTPUT_DIR overrides it for local runs. mkdirSync with
  // recursive:true is a no-op when the directory already exists — the
  // program never chmods, removes or renames the directory itself.
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  writeFileSync(file, ENTRY_LINE, "utf8");
  verifyOutput(file, ENTRY_LINE);
  console.log(`entry written to ${file} (${charCount(ENTRY_LINE)} chars, verified)`);
  console.log(ENTRY_LINE);
}

main();
