// What Your Rice Cooker Has Been Waiting to Say — one-line entry runner.
//
// Reads the entry line from entry.txt next to this file, checks it against
// the competition gate (1-140 characters, exactly one line, non-blank) and
// copies it into the grading output directory. The line itself is data, so
// this program never hard-codes it: change entry.txt, not this file.

import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Competition gate, from the bounty brief.
const MIN_CHARS = 1;
const MAX_CHARS = 140;
const FALLBACK_OUTPUT_DIR = "/output";

// Where this program lives; entry.txt ships next to it in the repo.
const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(scriptDir, "entry.txt");

// Grading harness hands us the output directory; default to /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || FALLBACK_OUTPUT_DIR;
const targetPath = join(outDir, "entry.txt");

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Load the raw entry. A missing entry.txt is a build problem, not a
// validation failure, so it gets its own message.
let rawText;
try {
  rawText = readFileSync(sourcePath, "utf8");
} catch (err) {
  fail(`cannot read ${sourcePath}: ${err.code ?? err.message}`);
}

// Trailing line breaks are file formatting, not part of the line.
const line = rawText.replace(/[\r\n]+$/, "");

// Gate 1: the line must not be blank or only whitespace.
if (line.trim().length === 0) {
  fail("line is blank — entry.txt must contain one non-empty line");
}

// Gate 2: exactly one line. Any embedded newline or carriage return
// means the file holds more than one line, which the judge rejects.
if (/[\r\n]/.test(line)) {
  fail("line must be exactly one line (no embedded newline or carriage return — split it into a single line first)");
}

// Gate 3: length, counted in Unicode characters (not bytes).
const charCount = [...line].length;
if (charCount < MIN_CHARS) {
  fail(`line is ${charCount} characters — too short, need at least ${MIN_CHARS}`);
}
if (charCount > MAX_CHARS) {
  fail(`line is ${charCount} characters — too long, at most ${MAX_CHARS} allowed`);
}

// All gates passed: write the exact line to the output directory.
mkdirSync(outDir, { recursive: true });
writeFileSync(targetPath, line, "utf8");
chmodSync(targetPath, 0o644);

console.log(`wrote ${charCount} characters to ${targetPath}`);
