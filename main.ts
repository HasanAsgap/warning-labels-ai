import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Reads the one-line warning label from entry.txt, validates it against the
// competition gate (UTF-8 text, 1-200 characters, exactly one line, not only
// whitespace), then writes it unchanged to $MAKEFUN_OUTPUT_DIR/entry.txt.
// The entry is kept short and plain ASCII: the ranking tie-break favours
// fewer bytes, then the earlier receipt, so nothing here pads the line.
const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

function readEntry(): string {
  const raw = readFileSync(join(root, "entry.txt"));
  // Round-trip through UTF-8: a malformed byte sequence fails the decode
  // instead of silently reaching the output.
  const text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
  return text;
}

function validateEntry(text: string): void {
  if (text.length < 1 || text.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  for (const ch of text) {
    if (ch.charCodeAt(0) < 0x20) {
      throw new Error("entry must not contain control characters");
    }
  }
}

function main(): void {
  const entry = readEntry();
  validateEntry(entry);
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  console.log(`wrote ${entry.length} chars to ${target}`);
}

main();
