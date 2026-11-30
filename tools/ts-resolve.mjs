import { readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const tsExtensions = ['.ts', '.tsx'];

function resolveTsCandidate(specifierUrl) {
  const path = fileURLToPath(specifierUrl);
  if (extname(path) === '.js') {
    const tsPath = path.slice(0, -3) + '.ts';
    try {
      readFileSync(tsPath);
      return pathToFileURL(tsPath).href;
    } catch {
      return null;
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (!specifier.startsWith('.') && !specifier.startsWith('file:')) {
      throw error;
    }

    const parent = context.parentURL
      ? dirname(fileURLToPath(context.parentURL))
      : process.cwd();
    const absolute = specifier.startsWith('file:')
      ? specifier
      : pathToFileURL(join(parent, specifier)).href;

    const mapped = resolveTsCandidate(absolute);
    if (mapped) {
      return nextResolve(mapped, context);
    }

    for (const ext of tsExtensions) {
      try {
        return await nextResolve(absolute.endsWith(ext) ? absolute : absolute + ext, context);
      } catch {
        // continue
      }
    }

    throw error;
  }
}
