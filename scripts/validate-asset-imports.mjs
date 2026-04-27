import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const PROJECT_ROOT = process.cwd();
const SOURCE_ROOT = path.join(PROJECT_ROOT, 'src');
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx']);

const toPosix = (value) => value.replace(/\\/g, '/');

const getTrackedFiles = () => {
  const output = execSync('git ls-files', {
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

const walkFiles = (dirPath, collector = []) => {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      walkFiles(fullPath, collector);
      continue;
    }

    if (CODE_EXTENSIONS.has(path.extname(entry.name))) {
      collector.push(fullPath);
    }
  }

  return collector;
};

const readImportSpecifiers = (fileContent) => {
  const specifiers = [];
  const patterns = [
    /(?:import|export)\s+(?:[^'"\n]*?\s+from\s+)?['"]([^'"\n]+)['"]/g,
    /import\(\s*['"]([^'"\n]+)['"]\s*\)/g,
  ];

  for (const pattern of patterns) {
    for (const match of fileContent.matchAll(pattern)) {
      specifiers.push(match[1]);
    }
  }

  return specifiers;
};

const resolveSpecifierToProjectPath = (specifier, importerProjectPath) => {
  if (specifier.startsWith('@/')) {
    return toPosix(path.posix.join('src', specifier.slice(2)));
  }

  if (specifier.startsWith('/src/')) {
    return toPosix(specifier.slice(1));
  }

  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    const importerDir = path.posix.dirname(importerProjectPath);
    const resolved = path.posix.normalize(
      path.posix.join(importerDir, specifier),
    );
    return toPosix(resolved);
  }

  return null;
};

const trackedFiles = getTrackedFiles();
const trackedSet = new Set(trackedFiles);
const trackedLowerMap = new Map();

for (const trackedPath of trackedFiles) {
  const lower = trackedPath.toLowerCase();
  const matches = trackedLowerMap.get(lower) ?? [];
  matches.push(trackedPath);
  trackedLowerMap.set(lower, matches);
}

const sourceFiles = walkFiles(SOURCE_ROOT);
const errors = [];

for (const sourceFile of sourceFiles) {
  const sourceProjectPath = toPosix(path.relative(PROJECT_ROOT, sourceFile));
  const content = fs.readFileSync(sourceFile, 'utf8');
  const specifiers = readImportSpecifiers(content);

  for (const specifier of specifiers) {
    const resolvedProjectPath = resolveSpecifierToProjectPath(
      specifier,
      sourceProjectPath,
    );

    if (!resolvedProjectPath) {
      continue;
    }

    if (!resolvedProjectPath.startsWith('src/assets/')) {
      continue;
    }

    if (trackedSet.has(resolvedProjectPath)) {
      continue;
    }

    const caseInsensitiveMatch = trackedLowerMap.get(
      resolvedProjectPath.toLowerCase(),
    );

    if (caseInsensitiveMatch?.length) {
      errors.push(
        [
          `Case mismatch in ${sourceProjectPath}:`,
          `  import:  ${specifier}`,
          `  resolved: ${resolvedProjectPath}`,
          `  tracked: ${caseInsensitiveMatch.join(', ')}`,
        ].join('\n'),
      );
      continue;
    }

    const absolutePath = path.join(PROJECT_ROOT, resolvedProjectPath);

    if (fs.existsSync(absolutePath)) {
      errors.push(
        [
          `Untracked asset reference in ${sourceProjectPath}:`,
          `  import:  ${specifier}`,
          `  resolved: ${resolvedProjectPath}`,
          '  detail: File exists locally but is not tracked by git.',
        ].join('\n'),
      );
      continue;
    }

    errors.push(
      [
        `Missing asset in ${sourceProjectPath}:`,
        `  import:  ${specifier}`,
        `  resolved: ${resolvedProjectPath}`,
      ].join('\n'),
    );
  }
}

if (errors.length > 0) {
  console.error('\nAsset import validation failed.');
  console.error('Fix these asset path issues before building:\n');
  console.error(errors.join('\n\n'));
  process.exit(1);
}

console.log('Asset import validation passed.');
