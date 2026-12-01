import fs from 'node:fs/promises';
import path from 'node:path';

export async function assertPackageOutput(root, output) {
  const base = path.resolve(root), target = path.resolve(output);
  const within = (parent, child) => {
    const rel = path.relative(parent, child);
    return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
  };
  if (!within(base, target)) throw Error('PDF output must be inside the package directory.');
  const realBase = await fs.realpath(base);
  let current = base;
  for (const part of path.relative(base, target).split(path.sep)) {
    current = path.join(current, part);
    let stat;
    try { stat = await fs.lstat(current); }
    catch (error) { if (error.code === 'ENOENT') return target; throw error; }
    if (stat.isSymbolicLink()) {
      const real = await fs.realpath(current);
      if (!within(realBase, real)) throw Error('PDF output symlink escapes the package directory.');
    }
  }
  return target;
}
