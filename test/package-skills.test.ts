/**
 * Packaging guard for the consumer agent skills.
 *
 * `cli/install-skills.mjs` (bin `reke-ui install-skills`) copies the consumer
 * skills out of the installed package. Releases are published from a clean git
 * checkout, so a skill that is git-ignored, missing from `package.json#files`,
 * or absent from the tarball silently ships an empty CLI. These tests fail the
 * suite (and therefore the release workflow) when that happens.
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'cli', 'install-skills.mjs');
const EXPECTED_SKILLS = ['reke-ui-consumer', 'reke-bridge', 'reke-design-system'];

interface PackFile {
  path: string;
}

interface PackResult {
  files: PackFile[];
}

interface PackageJson {
  version: string;
  files: string[];
}

interface RunResult {
  status: number | null;
  stdout: string;
  stderr: string;
}

function readPackageJson(): PackageJson {
  return JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as PackageJson;
}

/** Parses `CONSUMER_SKILLS` out of the CLI source (the CLI runs on import, so it cannot be imported). */
function readConsumerSkills(): string[] {
  const source = readFileSync(CLI, 'utf8');
  const match = source.match(/const CONSUMER_SKILLS = \[([^\]]*)\]/);
  if (!match) throw new Error('CONSUMER_SKILLS not found in cli/install-skills.mjs');
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

function packedFiles(): string[] {
  const result = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (result.status !== 0) throw new Error(`npm pack failed: ${result.stderr}`);
  const [pack] = JSON.parse(result.stdout) as PackResult[];
  return pack.files.map((f) => f.path);
}

function runCli(cwd: string, args: string[] = [], cli = CLI): RunResult {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

const scratch: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  scratch.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('consumer skills packaging', () => {
  it('lists exactly the expected consumer skills in the CLI', () => {
    expect(readConsumerSkills()).toEqual(EXPECTED_SKILLS);
  });

  it('includes every CONSUMER_SKILLS entry in package.json#files', () => {
    const { files } = readPackageJson();
    for (const name of readConsumerSkills()) {
      expect(files).toContain(`.claude/skills/${name}`);
    }
  });

  it('keeps every consumer skill out of .gitignore so CI checkouts contain it', () => {
    for (const name of readConsumerSkills()) {
      const path = `.claude/skills/${name}/SKILL.md`;
      // `git check-ignore` exits 1 when the path is NOT ignored.
      const result = spawnSync('git', ['check-ignore', '-q', path], { cwd: ROOT });
      expect(result.status, `${path} is git-ignored`).toBe(1);
    }
  });

  it('ships every consumer SKILL.md in the npm tarball', { timeout: 60_000 }, () => {
    const files = packedFiles();
    for (const name of readConsumerSkills()) {
      expect(files).toContain(`.claude/skills/${name}/SKILL.md`);
    }
  });

  it('does not ship machine-specific absolute paths in consumer skills', () => {
    for (const name of readConsumerSkills()) {
      const path = join(ROOT, '.claude', 'skills', name, 'SKILL.md');
      expect(existsSync(path), `${path} missing`).toBe(true);
      expect(readFileSync(path, 'utf8')).not.toMatch(/\/Users\/|\/home\/[a-z]|[A-Z]:\\\\/);
    }
  });
});

describe('reke-ui install-skills', () => {
  it('copies the three consumer skills into <cwd>/.claude/skills and writes the marker', () => {
    const consumer = makeTempDir('reke-ui-consumer-');
    const { version } = readPackageJson();

    const result = runCli(consumer);

    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
    for (const name of EXPECTED_SKILLS) {
      expect(result.stdout).toContain(`  + ${name}\n`);
      const installed = join(consumer, '.claude', 'skills', name, 'SKILL.md');
      expect(existsSync(installed), `${installed} not installed`).toBe(true);
      expect(readFileSync(installed, 'utf8')).toBe(
        readFileSync(join(ROOT, '.claude', 'skills', name, 'SKILL.md'), 'utf8'),
      );
    }
    expect(readdirSync(join(consumer, '.claude', 'skills')).sort()).toEqual(
      [...EXPECTED_SKILLS].sort(),
    );
    const marker = JSON.parse(
      readFileSync(join(consumer, '.claude', '.reke-ui-skills-version'), 'utf8'),
    ) as { package: string; version: string; skills: string[] };
    expect(marker.package).toBe('reke-ui');
    expect(marker.version).toBe(version);
    expect(marker.skills).toEqual(EXPECTED_SKILLS);
  });

  it('writes nothing with --dry-run', () => {
    const consumer = makeTempDir('reke-ui-consumer-');

    const result = runCli(consumer, ['--dry-run']);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('DRY RUN');
    for (const name of EXPECTED_SKILLS) expect(result.stdout).toContain(`  + ${name}\n`);
    expect(existsSync(join(consumer, '.claude'))).toBe(false);
  });

  it('reports nothing to do on a second run at the same version', () => {
    const consumer = makeTempDir('reke-ui-consumer-');
    expect(runCli(consumer).status).toBe(0);

    const result = runCli(consumer);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Nothing to do');
  });

  it('fails without writing anything when the package is missing a consumer skill', () => {
    // A package root that ships only one of the three skills.
    const pkg = makeTempDir('reke-ui-broken-pkg-');
    mkdirSync(join(pkg, 'cli'));
    cpSync(CLI, join(pkg, 'cli', 'install-skills.mjs'));
    writeFileSync(join(pkg, 'package.json'), '{"name":"reke-ui","version":"0.0.0-test"}\n');
    cpSync(
      join(ROOT, '.claude', 'skills', 'reke-ui-consumer'),
      join(pkg, '.claude', 'skills', 'reke-ui-consumer'),
      { recursive: true },
    );
    const consumer = makeTempDir('reke-ui-consumer-');

    const result = runCli(consumer, [], join(pkg, 'cli', 'install-skills.mjs'));

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing consumer skills in package: reke-bridge, reke-design-system');
    expect(existsSync(join(consumer, '.claude'))).toBe(false);
  });
});
