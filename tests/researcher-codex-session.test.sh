#!/usr/bin/env bash
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SK="$ROOT/plugins/re-searcher/skills/re-searcher/scripts"
pass=0; fail=0
ok(){ printf '  PASS  %s\n' "$1"; pass=$((pass+1)); }
no(){ printf '  FAIL  %s  <<%s>>\n' "$1" "${2:-}"; fail=$((fail+1)); }
has(){ case "$1" in *"$2"*) return 0;; *) return 1;; esac }

W="$(mktemp -d)"; S="$W/sessions/2026/07/10"; P="$W/project"; V="$W/vault"
mkdir -p "$S" "$P"
T="$S/rollout-root-thread.jsonl"
node - "$T" "$P" <<'NODE'
const fs = require('fs');
const [file, cwd] = process.argv.slice(2);
const rows = [
  {type:'session_meta',payload:{id:'root-thread',cwd,cli_version:'1.2.3',parent_thread_id:null}},
  {type:'event_msg',payload:{type:'user_message',message:'Research Codex plugins'}},
  {type:'response_item',payload:{type:'web_search_call',action:{query:'Codex plugins'},status:'completed'}},
  {type:'response_item',payload:{type:'custom_tool_call',name:'apply_patch',input:'*** Begin Patch\n*** Add File: '+cwd+'/notes.md\n*** End Patch'}},
  {type:'event_msg',payload:{type:'agent_message',phase:'final_answer',message:'Codex plugins package reusable skills and related components for installation across supported Codex surfaces. This fixture answer is intentionally long enough to be harvested.'}}
];
fs.writeFileSync(file, rows.map(JSON.stringify).join('\n')+'\n');
NODE

OUT=$(node "$SK/transcript-mine.js" "$T"); rc=$?
{ [ $rc -eq 0 ] && has "$OUT" '"sessionId":"root-thread"' && has "$OUT" 'Codex plugins' && has "$OUT" 'notes.md'; } && ok "mine Codex transcript" || no "mine" "rc=$rc $OUT"

CODEX_SESSIONS_DIR="$W/sessions" node "$SK/vault-init.js" --vault "$V" >/dev/null 2>&1
OUT=$(CODEX_SESSIONS_DIR="$W/sessions" node "$SK/vault-harvest.js" --latest --cwd "$P" --vault "$V" --topic codex-plugins); rc=$?
{ [ $rc -eq 0 ] && has "$OUT" '"status":"harvested"' && has "$OUT" '"session":"root-thread"'; } && ok "harvest latest matching cwd" || no "harvest" "rc=$rc $OUT"
grep -R -q 'notes.md' "$V/topics/codex-plugins/runs" && ok "harvest records edited file" || no "edited file" ""
find "$V/topics/codex-plugins/runs" -path '*/transcripts/*.gz' | grep -q . && ok "harvest preserves transcript" || no "transcript copy" ""

OUT=$(CODEX_SESSIONS_DIR="$W/sessions" node "$SK/vault-harvest.js" root-thread --vault "$V" --topic codex-plugins); rc=$?
{ [ $rc -eq 0 ] && has "$OUT" 'already-harvested'; } && ok "harvest idempotent" || no "idempotent" "rc=$rc $OUT"

rm -rf "$W"
echo
echo "researcher-codex-session: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
