#!/usr/bin/env node
/**
 * Mobile Powertools — Session & Workspace Telemetry Collector (v1.1.0)
 * Zero external dependencies (Node.js >= 22).
 *
 * Collects real workspace git stats, artifact listings, optional transcript.jsonl
 * data (if materialized on disk), and merges with agent-provided session JSON.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, join, resolve } from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key.startsWith('--')) {
      const name = key.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[name] = true;
      } else {
        args[name] = next;
        i += 1;
      }
    }
  }
  return args;
}

function safeExec(cmd, cmdArgs, cwd) {
  try {
    return execFileSync(cmd, cmdArgs, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 4000,
    }).trim();
  } catch {
    return '';
  }
}

function collectGitInfo(cwd) {
  const inside = safeExec('git', ['rev-parse', '--is-inside-work-tree'], cwd);
  if (inside !== 'true') {
    return { isRepo: false, branch: null, repoName: null, changes: [], recentCommits: [] };
  }
  const topLevel = safeExec('git', ['rev-parse', '--show-toplevel'], cwd);
  const branch = safeExec('git', ['rev-parse', '--abbrev-ref', 'HEAD'], cwd) || 'HEAD';
  const statusRaw = safeExec('git', ['status', '--porcelain'], cwd);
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

function collectArtifacts(artifactDir) {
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

function parseTranscriptIfPresent(artifactDir) {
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

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cwd = resolve(args.cwd || process.cwd());
  const artifactDir = args['artifact-dir'] ? resolve(args['artifact-dir']) : '';
  const sessionJsonPath = args['session-json'] ? resolve(args['session-json']) : '';

  let sessionInput = {};
  if (sessionJsonPath && existsSync(sessionJsonPath)) {
    sessionInput = JSON.parse(readFileSync(sessionJsonPath, 'utf8'));
  }

  const git = collectGitInfo(cwd);
  const artifacts = collectArtifacts(artifactDir);
  const transcript = parseTranscriptIfPresent(artifactDir);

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

  const payload = {
    generatedAt: new Date().toISOString(),
    title: sessionInput.title || '',
    subtitle: sessionInput.subtitle || '',
    environment: {
      platform: sessionInput.platform || 'Android PWA / Cloud VM',
      cwd,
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

  process.stdout.write(JSON.stringify(payload, null, 2));
}

main();
