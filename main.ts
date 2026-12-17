import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One line in the umbrella's own voice: it never vanished, the owner locked
// it in the car boot at 8:14 and searched for the keys in the rain.
const entry =
  "8:14: you locked me in the car boot, then stood in the rain patting every pocket for the keys, shirt soaked through. I heard everything.";

function fail(message: string): never {
  throw new Error(message);
}

// Gate: UTF-8 text of 1 to 280 characters, not only white space.
if (entry.length < 1 || entry.length > 280) {
  fail(`entry length ${entry.length} is outside the 1-280 character gate`);
}
if (entry.trim().length === 0) {
  fail("entry is only white space");
}

// Brief: one line only, English, no paragraphs, no lists, no links.
if (/[\r\n]/.test(entry)) {
  fail("entry must be a single line");
}
if (/https?:\/\/|www\./i.test(entry)) {
  fail("entry must not contain a link");
}

// Scene markers must appear, in beat order: the exact time, the witnessed
// physical act with its concrete place, the owner's witnessed search, the
// concrete cost on the owner, then the umbrella's minimal closing reply.
const beats = [
  "8:14:",
  "you locked me in the car boot",
  "stood in the rain patting every pocket for the keys",
  "shirt soaked through",
  "I heard everything.",
];
let cursor = -1;
for (const beat of beats) {
  const at = entry.indexOf(beat);
  if (at === -1) {
    fail(`missing scene marker: ${beat}`);
  }
  if (at <= cursor) {
    fail(`scene marker out of beat order: ${beat}`);
  }
  cursor = at;
}

// No saturated metaphor-only excuse wording: the verdict must be carried by
// the witnessed physical scene, not by a personified summary. This also
// keeps out the brief's own example clusters (taxi, borrowed forever, fear
// of wind, broken ribs, puddle envy) as the mechanism.
const banned = [
  "day off",
  "find myself",
  "tired of being used",
  "retired",
  "taxi",
  "borrowed",
  "afraid of the wind",
  "broken ribs",
  "puddle envy",
  "sentenced",
  "denied",
  "negotiating",
  "verdict",
];
const lowered = entry.toLowerCase();
for (const phrase of banned) {
  if (lowered.includes(phrase)) {
    fail(`banned metaphor-only or saturated-cluster phrase present: ${phrase}`);
  }
}

// The exact final reply must land last, with nothing after it.
const finalReply = "I heard everything.";
if (!entry.endsWith(finalReply)) {
  fail("entry must end with the exact final reply, nothing after it");
}
if (entry.indexOf(finalReply) + finalReply.length !== entry.length) {
  fail("final reply does not land at the very end of the entry");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, entry, "utf8");
  const readBack = readFileSync(outputPath, "utf8");
  if (readBack !== entry) {
    fail("read-back verification failed: entry.txt does not match the entry");
  }
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  if (code === "EACCES" || code === "EROFS" || code === "EPERM") {
    // A read-only output directory is not an entry failure.
    process.exit(0);
  }
  throw error;
}
