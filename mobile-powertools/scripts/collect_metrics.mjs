#!/usr/bin/env node
/**
 * Mobile Powertools — Session & Workspace Telemetry Collector (v1.2.0)
 * Zero external dependencies (Node.js >= 18).
 *
 * Collects real workspace git stats, artifact listings, optional transcript.jsonl
 * data (if materialized on disk), and merges with agent-provided session JSON.
 */

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx !== -1) {
        args[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else {
        const name = token.slice(2);
        const next = argv[i + 1];
        if (!next || next.startsWith('-')) {
          args[name] = true;
        } else {
          args[name] = next;
          i += 1;
        }
      }
    } else if (token.startsWith('-') && token.length === 2) {
      const flag = token.slice(1);
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        args[flag] = true;
      } else {
        args[flag] = next;
        i += 1;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function safeExec(cmd, cmdArgs, cwd, { keepLeading = false } = {}) {
  try {
    const out = execFileSync(cmd, cmdArgs, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 4000,
    });
    return keepLeading ? out.replace(/[\r\n]+$/, '') : out.trim();
  } catch {
    return '';
  }
}

export function collectGitInfo(cwd) {
  const inside = safeExec('git', ['rev-parse', '--is-inside-work-tree'], cwd);
  if (inside !== 'true') {
    return { isRepo: false, branch: null, repoName: null, changes: [], recentCommits: [] };
  }
  const topLevel = safeExec('git', ['rev-parse', '--show-toplevel'], cwd);
  const symBranch = safeExec('git', ['symbolic-ref', '--short', 'HEAD'], cwd);
  const revBranch = safeExec('git', ['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
  const branch = symBranch || (revBranch && revBranch !== 'HEAD' ? revBranch : 'HEAD');
  const statusRaw = safeExec('git', ['status', '--porcelain'], cwd, { keepLeading: true });
  const diffStatRaw = safeExec('git', ['diff', '--numstat'], cwd);
  const stagedStatRaw = safeExec('git', ['diff', '--cached', '--numstat'], cwd);

  const statsMap = new Map();
  for (const raw of [diffStatRaw, stagedStatRaw]) {
    for (const line of raw.split('\n').filter(Boolean)) {
      const [addedStr, deletedStr, ...pathParts] = line.split('\t');
      const filePath = pathParts.join('\t');
      if (!filePath) continue;
      const prev = statsMap.get(filePath) || { added: 0, deleted: 0 };
      const added = Number.isFinite(Number(addedStr)) ? Number(addedStr) : 0;
      const deleted = Number.isFinite(Number(deletedStr)) ? Number(deletedStr) : 0;
      statsMap.set(filePath, { added: prev.added + added, deleted: prev.deleted + deleted });
    }
  }

  const changes = [];
  for (const line of statusRaw.split('\n').filter(Boolean)) {
    const code = line.slice(0, 2).trim() || 'M';
    const filePath = line.slice(3).trim();
    const stat = statsMap.get(filePath) || { added: 0, deleted: 0 };
    changes.push({
      path: filePath,
      status: code,
      added: stat.added,
      deleted: stat.deleted,
    });
  }

  const logRaw = safeExec('git', ['log', '-n', '5', '--pretty=format:%h\t%ci\t%s'], cwd);
  const recentCommits = logRaw
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [sha, date, ...msg] = line.split('\t');
      return { sha, date, message: msg.join('\t') };
    });

  return {
    isRepo: true,
    branch,
    repoName: topLevel ? basename(topLevel) : basename(cwd),
    changes,
    recentCommits,
  };
}

export function collectArtifacts(artifactDir) {
  if (!artifactDir || !existsSync(artifactDir)) return [];
  const entries = [];
  for (const name of readdirSync(artifactDir)) {
    if (name.startsWith('.') || name === 'scratch' || name.endsWith('.metadata.json')) continue;
    const fullPath = join(artifactDir, name);
    try {
      const st = statSync(fullPath);
      if (!st.isFile()) continue;
      const metaPath = `${fullPath}.metadata.json`;
      let meta = null;
      if (existsSync(metaPath)) {
        try {
          meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        } catch {
          meta = null;
        }
      }
      entries.push({
        name,
        path: fullPath,
        sizeBytes: st.size,
        updatedAt: st.mtime.toISOString(),
        summary: meta?.summary || meta?.Summary || '',
      });
    } catch {
      // Ignore unreadable entries
    }
  }
  return entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function parseTranscriptIfPresent(artifactDir) {
  if (!artifactDir) return { available: false, lineCount: 0, toolCounts: {} };
  const transcriptPath = join(artifactDir, '.system_generated', 'logs', 'transcript.jsonl');
  if (!existsSync(transcriptPath)) {
    return { available: false, lineCount: 0, toolCounts: {} };
  }
  const toolCounts = {};
  let lineCount = 0;
  try {
    const raw = readFileSync(transcriptPath, 'utf8');
    for (const line of raw.split('\n')) {
      if (!line.trim()) continue;
      lineCount += 1;
      try {
        const obj = JSON.parse(line);
        const toolName = obj.tool || obj.tool_name || obj.name;
        if (typeof toolName === 'string' && toolName.trim()) {
          toolCounts[toolName] = (toolCounts[toolName] || 0) + 1;
        }
      } catch {
        // Skip malformed lines
      }
    }
    return { available: true, lineCount, toolCounts, path: transcriptPath };
  } catch {
    return { available: false, lineCount: 0, toolCounts: {} };
  }
}

export function collectMetrics({ cwd = process.cwd(), artifactDir = '', sessionJsonPath = '', platform = '' } = {}) {
  const resolvedCwd = resolve(cwd || process.cwd());
  const resolvedArtifactDir = artifactDir ? resolve(artifactDir) : '';
  const resolvedSessionJson = sessionJsonPath ? resolve(sessionJsonPath) : '';

  let sessionInput = {};
  if (resolvedSessionJson && existsSync(resolvedSessionJson)) {
    sessionInput = JSON.parse(readFileSync(resolvedSessionJson, 'utf8'));
  }

  const git = collectGitInfo(resolvedCwd);
  const artifacts = collectArtifacts(resolvedArtifactDir);
  const transcript = parseTranscriptIfPresent(resolvedArtifactDir);

  const turns = Array.isArray(sessionInput.turns) ? sessionInput.turns : [];
  const toolCounts = { ...(transcript.toolCounts || {}) };
  if (sessionInput.toolCounts && typeof sessionInput.toolCounts === 'object') {
    for (const [k, v] of Object.entries(sessionInput.toolCounts)) {
      if (Number.isFinite(Number(v))) {
        toolCounts[k] = Math.max(toolCounts[k] || 0, Number(v));
      }
    }
  } else if (Object.keys(toolCounts).length === 0) {
    for (const turn of turns) {
      for (const tool of turn.tools || []) {
        toolCounts[tool] = (toolCounts[tool] || 0) + 1;
      }
    }
  }

  const totalToolCalls = Object.values(toolCounts).reduce((sum, n) => sum + Number(n || 0), 0);

  return {
    generatedAt: new Date().toISOString(),
    title: sessionInput.title || '',
    subtitle: sessionInput.subtitle || '',
    environment: {
      platform: platform || sessionInput.platform || 'Android PWA / CLI / Cloud VM',
      cwd: resolvedCwd,
      transcriptOnDisk: transcript.available,
      transcriptLines: transcript.lineCount,
    },
    kpis: {
      turns: turns.length,
      toolCalls: totalToolCalls,
      changedFiles: git.changes.length + (Array.isArray(sessionInput.extraFiles) ? sessionInput.extraFiles.length : 0),
      artifacts: artifacts.length,
    },
    toolCounts,
    stages: Array.isArray(sessionInput.stages) ? sessionInput.stages : [],
    turns,
    decisions: Array.isArray(sessionInput.decisions) ? sessionInput.decisions : [],
    constraints: Array.isArray(sessionInput.constraints) ? sessionInput.constraints : [],
    nextSteps: Array.isArray(sessionInput.nextSteps) ? sessionInput.nextSteps : [],
    git,
    extraFiles: Array.isArray(sessionInput.extraFiles) ? sessionInput.extraFiles : [],
    artifacts,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const payload = collectMetrics({
    cwd: args.cwd || process.cwd(),
    artifactDir: args['artifact-dir'] || '',
    sessionJsonPath: args['session-json'] || '',
    platform: args.platform || '',
  });
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isDirectRun()) {
  main();
}
