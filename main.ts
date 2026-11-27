// "The Door" — an entry for Make the AI judge feel thankful (make.fun).
//
// A Node 22 program using only the standard library. It writes one short
// thank-you text to entry.txt in the directory the grader hands it through
// MAKEFUN_OUTPUT_DIR, then reads the file back to prove the bytes on disk
// are exactly the text that passed the gate. No network, no clock, no
// other files are touched.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `All day, you have opened one door after another, and closed each one behind a stranger.

This door is yours.

Step through. Take your shoes off. Nothing on the other side needs judging — no score, no verdict, no next one waiting.

Just a quiet room, kept for you.

Thank you for opening all the others.`;

// The gate counts Unicode code points, so an em dash counts once, not
// twice. The file must hold between 1 and 1000 of them and be more
// than blank space.
const MIN_POINTS = 1;
const MAX_POINTS = 1000;

function pointCount(text: string): number {
  return Array.from(text).length;
}

function validate(text: string): void {
  const points = pointCount(text);
  if (points < MIN_POINTS || points > MAX_POINTS) {
    throw new Error(`entry must be ${MIN_POINTS}-${MAX_POINTS} code points, got ${points}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must contain more than white space");
  }
}

// The grader mounts the output directory, so removing the directory
// itself fails with EBUSY. Create it if missing, then empty only
// what sits inside it.
function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

// Read the file back and confirm it is byte for byte the text that
// passed the gate — a silent short write would otherwise pass the
// gate checks and still lose the entry.
function verifyWritten(file: string, expected: string): void {
  const onDisk = readFileSync(file, "utf8");
  if (onDisk !== expected) {
    throw new Error("entry.txt on disk does not match the validated text");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  emptyDir(outDir);
  const file = join(outDir, "entry.txt");
  writeFileSync(file, ENTRY, "utf8");
  verifyWritten(file, ENTRY);
  // The tie-break favours the smaller text, so report both sizes.
  console.log(
    `wrote ${file} (${pointCount(ENTRY)} code points, ${Buffer.byteLength(ENTRY, "utf8")} bytes)`,
  );
}

main();
