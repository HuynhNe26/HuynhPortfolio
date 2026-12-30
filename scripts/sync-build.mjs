import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const frontendNext = path.join(root, 'frontend', '.next');
const rootNext = path.join(root, '.next');

const EXCLUDED_DIRS = new Set(['dev', 'cache']);

function copyBuildDir(src, dest) {
  fs.cpSync(src, dest, {
    recursive: true,
    filter: (sourcePath) => {
      const rel = path.relative(src, sourcePath);
      if (!rel) return true;
      const topSegment = rel.split(path.sep)[0];
      return !EXCLUDED_DIRS.has(topSegment);
    },
  });
}

if (fs.existsSync(frontendNext)) {
  try {
    if (fs.existsSync(rootNext)) {
      fs.rmSync(rootNext, { recursive: true, force: true });
    }
    copyBuildDir(frontendNext, rootNext);
    console.log('✓ Copied production frontend/.next (excluding dev/cache) to root .next for Netlify deployment.');
  } catch (err) {
    console.warn('Warning syncing .next directory:', err);
  }
}
