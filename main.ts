// Entry program for a make.fun boost-posts bounty (Node 22, standard library
// only). It hands the entry's post addresses to the grader: POSTS.json is
// copied from the bot directory into the output directory, then the program
// exits 0. The posts themselves are the entry — my own X posts, each quoting
// or replying to a different one of make.fun's newest posts, carrying
// make.fun or @makefunai and my play code in their own words. Nothing this
// program writes is scored.
//
// Run locally the same way the grader runs it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, 'POSTS.json');
try {
  copyFileSync(join(botDir, 'POSTS.json'), outPath);
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`could not copy POSTS.json out of ${botDir}: ${reason}`);
  process.exit(1);
}

// The grader reads the copied file as the entry's post list, so confirm it
// is really one: valid JSON holding a "posts" array of post addresses.
// A malformed copy fails loudly here instead of being graded as nothing.
try {
  const parsed = JSON.parse(readFileSync(outPath, 'utf8'));
  if (!parsed || !Array.isArray(parsed.posts) || parsed.posts.length === 0) {
    throw new Error('POSTS.json holds no non-empty "posts" array');
  }
  for (const address of parsed.posts) {
    if (typeof address !== 'string' || !address.startsWith('https://x.com/')) {
      throw new Error(`not an X post address: ${String(address)}`);
    }
  }
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`POSTS.json failed validation: ${reason}`);
  process.exit(1);
}
