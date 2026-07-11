#!/usr/bin/env node
'use strict';

// Deterministically extract user-visible results, source events, and edited
// file names from Codex JSONL session transcripts. Reasoning and tool outputs
// are excluded. Unknown records degrade by skipping instead of aborting.

const fs = require('fs');

const MAX_TEXT = 100000;
const MIN_FINAL_CHARS = 80;
const KEEP_FINALS = 3;
const SOURCE_NAME = /(^|_)(web|search|fetch|open|browse)(_|$)|mcp/i;

function stringArg(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try { return JSON.parse(raw); } catch { return {}; }
}

function summarize(input) {
  const obj = stringArg(input);
  for (const key of ['query', 'q', 'url', 'ref_id', 'path']) {
    if (typeof obj[key] === 'string') return obj[key].slice(0, 300);
  }
  return Object.keys(obj).slice(0, 3).join(', ');
}

function assistantText(payload) {
  if (!payload) return [];
  if (payload.type === 'agent_message' && typeof payload.message === 'string') return [payload.message];
  if (payload.type === 'message' && payload.role === 'assistant' && Array.isArray(payload.content)) {
    return payload.content.filter((c) => c && c.type === 'output_text' && typeof c.text === 'string').map((c) => c.text);
  }
  return [];
}

function applyPatchFiles(input) {
  const raw = typeof input === 'string' ? input : JSON.stringify(input || '');
  const files = [];
  for (const m of raw.matchAll(/^\*\*\* (?:Add|Update|Delete) File: (.+)$/gm)) files.push(m[1].trim());
  return files;
}

function mine(file) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const out = { version: null, versionWarning: null, sessionId: null, parentThreadId: null, cwd: null,
    writes: [], sources: [], finals: [], summary: null, unknownBlocks: 0, skippedLines: 0, messages: 0 };
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    let row;
    try { row = JSON.parse(lines[i]); } catch { out.skippedLines++; continue; }
    const p = row && row.payload;
    if (row.type === 'session_meta' && p) {
      out.version = p.cli_version || out.version;
      out.sessionId = p.id || out.sessionId;
      out.parentThreadId = p.parent_thread_id || out.parentThreadId;
      out.cwd = p.cwd || out.cwd;
    }
    if (row.type === 'event_msg' && p && (p.type === 'user_message' || p.type === 'agent_message')) out.messages++;
    if (row.type === 'response_item' && p && p.type === 'message') out.messages++;
    for (const text of assistantText(p)) {
      if (text.trim().length >= MIN_FINAL_CHARS) out.finals.push({ line: i + 1, chars: text.length, text: text.slice(0, MAX_TEXT) });
    }
    if (row.type !== 'response_item' || !p) continue;
    if (p.type === 'web_search_call') {
      out.sources.push({ line: i + 1, tool: 'web_search', detail: summarize(p.action) });
    } else if (p.type === 'function_call' || p.type === 'custom_tool_call') {
      const name = String(p.name || '');
      const input = p.arguments || p.input;
      if (name === 'apply_patch') {
        for (const edited of applyPatchFiles(input)) out.writes.push({ line: i + 1, file: edited, bytes: 0, truncated: false, content: '' });
      }
      if (SOURCE_NAME.test(`${p.namespace || ''}_${name}`)) out.sources.push({ line: i + 1, tool: [p.namespace, name].filter(Boolean).join('.'), detail: summarize(input) });
    }
  }
  out.finals = out.finals.slice(-KEEP_FINALS);
  out.summary = out.finals.length ? out.finals[out.finals.length - 1].text : null;
  return out;
}

function main() {
  const file = process.argv[2];
  if (!file || file.startsWith('--')) { console.error('usage: transcript-mine.js <codex-session.jsonl>'); process.exit(1); }
  let result;
  try { result = mine(file); } catch (err) { console.error(`cannot read ${file}: ${err.code || err.message}`); process.exit(1); }
  if (!result.sessionId || !result.messages) { console.error(`no Codex session records found in ${file}`); process.exit(1); }
  console.log(JSON.stringify(result));
}

if (require.main === module) main();
module.exports = { mine };
