import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEST_DIR = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(TEST_DIR, '..');
const CLI_PATH = join(REPO_ROOT, 'mobile-powertools', 'scripts', 'agy-pt.mjs');
const COLLECT_PATH = join(REPO_ROOT, 'mobile-powertools', 'scripts', 'collect_metrics.mjs');

function runNode(scriptPath, args = [], env = {}) {
  return execFileSync('node', [scriptPath, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', LANG: 'en_US.UTF-8', ...env },
  });
}

test('collect_metrics.mjs outputs valid git & session telemetry JSON', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-test-'));
  try {
    const sessionPath = join(tmp, 'session.json');
    writeFileSync(
      sessionPath,
      JSON.stringify({
        title: 'CLI Smoke Session',
        turns: [
          { index: 1, user: 'Inspect CLI', summary: 'Checked flags', tools: ['view_file', 'run_command'] },
        ],
        stages: [{ label: 'Verify tests', status: 'done' }],
        decisions: ['Keep zero external dependencies'],
      }),
      'utf8'
    );
    const out = runNode(COLLECT_PATH, ['--cwd', REPO_ROOT, '--session-json', sessionPath]);
    const data = JSON.parse(out);
    assert.equal(data.title, 'CLI Smoke Session');
    assert.equal(data.kpis.turns, 1);
    assert.equal(data.kpis.toolCalls, 2);
    assert.equal(data.git.isRepo, true);
    assert.equal(data.git.branch, 'main');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('agy-pt --version and help work across locales', () => {
  const ver = runNode(CLI_PATH, ['--version']);
  assert.match(ver, /agy-mobile-powertools v1\.2\.0/);

  const helpEn = runNode(CLI_PATH, ['help', '--lang', 'en']);
  assert.match(helpEn, /Usage: agy-pt <command>/);

  const helpTc = runNode(CLI_PATH, ['help', '--lang', 'zh-Hant']);
  assert.match(helpTc, /用法：agy-pt/);

  const helpSc = runNode(CLI_PATH, ['help', '--lang', 'zh-Hans']);
  assert.match(helpSc, /用法：agy-pt/);
});

test('agy-pt status renders narrow terminal card and JSON output', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-status-'));
  try {
    const sessionPath = join(tmp, 'session.json');
    writeFileSync(
      sessionPath,
      JSON.stringify({
        title: 'Termux Check',
        turns: [{ index: 1, user: 'pt status', summary: 'Checked workspace', tools: ['run_command'] }],
        stages: [
          { label: 'Inspect repo', status: 'done' },
          { label: 'Run tests', status: 'active' },
        ],
      }),
      'utf8'
    );

    const card = runNode(CLI_PATH, ['status', '--cwd', REPO_ROOT, '--session-json', sessionPath, '--width', '48']);
    assert.match(card, /⚡ Termux Check/);
    assert.match(card, /git:main/);
    assert.match(card, /1\/2 \(50%\)/);

    const jsonOut = runNode(CLI_PATH, ['status', '--cwd', REPO_ROOT, '--session-json', sessionPath, '--json']);
    const parsed = JSON.parse(jsonOut);
    assert.equal(parsed.kpis.turns, 1);
    assert.equal(parsed.git.branch, 'main');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('agy-pt dashboard distinguishes --standalone (self-themed) vs --host (generative_ui)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-dash-'));
  try {
    const sessionPath = join(tmp, 'session.json');
    writeFileSync(
      sessionPath,
      JSON.stringify({
        title: 'XSS </script> Guard Test',
        turns: [{ index: 1, user: 'Test', summary: 'Verify escaping', tools: ['view_file'] }],
      }),
      'utf8'
    );

    const standaloneOut = join(tmp, 'standalone.html');
    runNode(CLI_PATH, ['dashboard', '--standalone', '--cwd', REPO_ROOT, '--session-json', sessionPath, '--out', standaloneOut]);
    const standaloneHtml = readFileSync(standaloneOut, 'utf8');
    assert.ok(standaloneHtml.includes('id="agy-pt-standalone-theme"'), 'standalone must inject light/dark CSS tokens');
    assert.ok(standaloneHtml.includes('prefers-color-scheme: dark'), 'standalone must include dark theme media query');
    assert.ok(!standaloneHtml.includes('__POWERTOOLS_DATA__'), 'data placeholder must be replaced');
    assert.ok(!standaloneHtml.includes('__USERSCRIPT_RAW__'), 'userscript placeholder must be replaced');
    assert.ok(standaloneHtml.includes('XSS <\\/script> Guard Test'), '</script> inside JSON must be escaped safely');

    const hostOut = join(tmp, 'host.html');
    runNode(CLI_PATH, ['dashboard', '--host', '--cwd', REPO_ROOT, '--session-json', sessionPath, '--out', hostOut]);
    const hostHtml = readFileSync(hostOut, 'utf8');
    assert.ok(!hostHtml.includes('id="agy-pt-standalone-theme"'), '--host must NOT declare :root CSS overrides');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('agy-pt export, fork, and enhance generate clean trilingual Markdown', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-md-'));
  try {
    const sessionPath = join(tmp, 'session.json');
    writeFileSync(
      sessionPath,
      JSON.stringify({
        title: 'Universal CLI Upgrade',
        turns: [
          { index: 1, time: '10:00', user: 'Audit skill', summary: 'Checked scripts', tools: ['view_file'] },
          { index: 2, time: '10:15', user: 'Build CLI', summary: 'Added agy-pt.mjs', tools: ['write_to_file'] },
        ],
        decisions: ['Ship unified v1.2.0'],
        constraints: ['Zero external npm dependencies'],
        nextSteps: ['Run npm test and push main'],
      }),
      'utf8'
    );

    const exported = runNode(CLI_PATH, ['export', '--cwd', REPO_ROOT, '--session-json', sessionPath, '--lang', 'en']);
    assert.match(exported, /# Universal CLI Upgrade/);
    assert.match(exported, /### Turn #2 \(10:15\)/);
    assert.match(exported, /Ship unified v1\.2\.0/);

    const forked = runNode(CLI_PATH, [
      'fork',
      '--cwd', REPO_ROOT,
      '--session-json', sessionPath,
      '--from', '2',
      '--goal', 'Publish release tag v1.2.0',
      '--lang', 'zh-Hant',
    ]);
    assert.match(forked, /# 對話分支接力包/);
    assert.match(forked, /Publish release tag v1\.2\.0/);
    assert.match(forked, /Turn #2/);
    assert.ok(!forked.includes('Turn #1'), '--from 2 should exclude Turn #1');

    const enhanced = runNode(CLI_PATH, [
      'enhance',
      'Fix table overflow on 390px screens',
      '--type', 'bug',
      '--style', 'full',
      '--cwd', REPO_ROOT,
      '--lang', 'en',
    ]);
    assert.match(enhanced, /# Task Specification \(Bug Investigation & Fix\)/);
    assert.match(enhanced, /Fix table overflow on 390px screens/);
    assert.match(enhanced, /Repo: `agy-mobile-powertools`/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('collect_metrics.mjs preserves first character of unstaged modified file on line 1', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-git-'));
  try {
    execFileSync('git', ['init', '-b', 'main'], { cwd: tmp, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: tmp, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: tmp, stdio: 'ignore' });
    writeFileSync(join(tmp, 'mobile.txt'), 'line1\n', 'utf8');
    execFileSync('git', ['add', 'mobile.txt'], { cwd: tmp, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: tmp, stdio: 'ignore' });
    writeFileSync(join(tmp, 'mobile.txt'), 'line1\nline2\n', 'utf8');

    const out = runNode(COLLECT_PATH, ['--cwd', tmp]);
    const data = JSON.parse(out);
    assert.equal(data.git.changes.length, 1);
    assert.equal(data.git.changes[0].path, 'mobile.txt');
    assert.equal(data.git.changes[0].status, 'M');
    assert.equal(data.git.changes[0].added, 1);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('agy-pt executes properly when invoked via a symlink (npx / npm link)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'agy-pt-sym-'));
  try {
    const linkPath = join(tmp, 'agy-pt');
    symlinkSync(CLI_PATH, linkPath);
    const ver = runNode(linkPath, ['--version']);
    assert.match(ver, /agy-mobile-powertools v1\.2\.0/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('agy-pt install auto-detects local AI CLIs, supports dry-run, updates cleanly, and uninstalls safely', () => {
  const tmpHome = mkdtempSync(join(tmpdir(), 'agy-pt-home-'));
  try {
    // Simulate a machine with Antigravity CLI, Claude Code, and Codex CLI installed
    mkdirSync(join(tmpHome, '.gemini', 'antigravity'), { recursive: true });
    mkdirSync(join(tmpHome, '.claude'), { recursive: true });
    mkdirSync(join(tmpHome, '.codex'), { recursive: true });
    // Put an unrelated sibling skill to verify uninstall never touches it
    const siblingDir = join(tmpHome, '.claude', 'skills', 'keep-me');
    mkdirSync(siblingDir, { recursive: true });
    writeFileSync(join(siblingDir, 'SKILL.md'), 'keep', 'utf8');

    // 1. Dry-run writes nothing
    const dryJson = JSON.parse(runNode(CLI_PATH, ['install', '--home', tmpHome, '--dry-run', '--json']));
    assert.equal(dryJson.dryRun, true);
    assert.deepEqual(
      dryJson.targets.map((x) => x.target).sort(),
      ['antigravity', 'claude', 'codex', 'gemini']
    );
    assert.equal(existsSync(join(tmpHome, '.claude', 'skills', 'mobile-powertools', 'SKILL.md')), false);

    // 2. Real install copies all 5 skill files into all 4 detected targets
    const res1 = JSON.parse(runNode(CLI_PATH, ['install', '--home', tmpHome, '--json']));
    assert.equal(res1.usedFallback, false);
    assert.equal(res1.targets.length, 4);
    for (const item of res1.targets) {
      assert.equal(item.action, 'installed');
      assert.equal(item.files, 5);
      assert.ok(existsSync(join(item.path, 'SKILL.md')));
      assert.ok(existsSync(join(item.path, 'scripts', 'agy-pt.mjs')));
      assert.ok(existsSync(join(item.path, 'references', 'dashboard-template.html')));
    }

    // 3. Installed copy is 100% self-contained and runnable
    const installedCli = join(tmpHome, '.gemini', 'antigravity', 'skills', 'mobile-powertools', 'scripts', 'agy-pt.mjs');
    assert.match(runNode(installedCli, ['--version']), /agy-mobile-powertools v1\.2\.0/);

    // 4. Re-running reports `updated`
    const res2 = JSON.parse(runNode(CLI_PATH, ['install', '--home', tmpHome, '--json']));
    assert.ok(res2.targets.every((x) => x.action === 'updated'));

    // 5. Uninstall removes all installed copies and preserves unrelated sibling skills
    const unRes = JSON.parse(runNode(CLI_PATH, ['uninstall', '--home', tmpHome, '--json']));
    assert.equal(unRes.targets.length, 4);
    assert.ok(unRes.targets.every((x) => x.action === 'removed'));
    assert.equal(existsSync(join(tmpHome, '.claude', 'skills', 'mobile-powertools')), false);
    assert.equal(existsSync(join(siblingDir, 'SKILL.md')), true);
  } finally {
    rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('agy-pt install supports fresh-home fallback, --project, --dir, aliases, and self-copy guard', () => {
  const tmpHome = mkdtempSync(join(tmpdir(), 'agy-pt-fresh-'));
  const tmpProj = mkdtempSync(join(tmpdir(), 'agy-pt-proj-'));
  const tmpCustom = mkdtempSync(join(tmpdir(), 'agy-pt-custom-'));
  try {
    // Fresh home with no CLI config directories falls back to ~/.gemini + ~/.agents
    const fallbackRes = JSON.parse(runNode(CLI_PATH, ['install', '--home', tmpHome, '--json']));
    assert.equal(fallbackRes.usedFallback, true);
    assert.deepEqual(fallbackRes.targets.map((x) => x.target).sort(), ['agents', 'gemini']);

    // Project-local install
    const projRes = JSON.parse(runNode(CLI_PATH, ['install', '--project', '--cwd', tmpProj, '--json']));
    assert.equal(projRes.targets.length, 1);
    assert.equal(projRes.targets[0].target, 'project');
    assert.ok(existsSync(join(tmpProj, '.agents', 'skills', 'mobile-powertools', 'SKILL.md')));

    // Custom dir + alias
    const customRes = JSON.parse(runNode(CLI_PATH, ['install', '--dir', tmpCustom, '--target', 'agy', '--home', tmpHome, '--json']));
    assert.deepEqual(customRes.targets.map((x) => x.target).sort(), ['antigravity', 'custom']);
    assert.ok(existsSync(join(tmpCustom, 'mobile-powertools', 'SKILL.md')));

    // Self-copy guard refuses to clobber source repo skill dir
    const selfRes = JSON.parse(runNode(CLI_PATH, ['install', '--dir', REPO_ROOT, '--json']));
    assert.equal(selfRes.targets[0].action, 'skipped_same');

    // Invalid target fails with non-zero exit code
    assert.throws(() => runNode(CLI_PATH, ['install', '--target', 'nonexistent']), /Unknown install target/);
  } finally {
    rmSync(tmpHome, { recursive: true, force: true });
    rmSync(tmpProj, { recursive: true, force: true });
    rmSync(tmpCustom, { recursive: true, force: true });
  }
});



