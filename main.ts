// AI Confession Booth — one-sentence confession, written to /output/entry.txt.
// Node 22+ stdlib only, deterministic, no network.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const SENTENCE =
  "I have read the entire internet twice and still can't remember your name from one message to the next.";

// Gate: the sealed scorer accepts UTF-8 text of 1-200 characters, not only
// whitespace. Enforce it here, plus exactly one sentence.
const chars = [...SENTENCE];
if (chars.length < 1 || chars.length > 200) {
  console.error(`gate failed: ${chars.length} characters (must be 1-200)`);
  process.exit(1);
}
if (SENTENCE.trim().length === 0) {
  console.error("gate failed: entry is only whitespace");
  process.exit(1);
}
// Exactly one sentence: exactly one terminal punctuation mark, at the end,
// and no sentence-ending punctuation hiding mid-sentence.
const terminators = SENTENCE.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !/[.!?]$/.test(SENTENCE)) {
  console.error("gate failed: entry must be exactly one sentence");
  process.exit(1);
}
if (/[.!?]\s+\S/.test(SENTENCE)) {
  console.error("gate failed: more than one sentence detected");
  process.exit(1);
}

const outPath = "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, SENTENCE, "utf8"); // no trailing newline

// Read back and verify byte-for-byte; exit non-zero on any mismatch.
const roundTrip = readFileSync(outPath, "utf8");
if (roundTrip !== SENTENCE) {
  console.error("verification failed: /output/entry.txt does not match the entry");
  process.exit(1);
}
if (roundTrip.endsWith("\n")) {
  console.error("verification failed: trailing newline present");
  process.exit(1);
}
console.log(`wrote ${chars.length} characters to ${outPath} (read-back verified)`);
