# Harvest Codex research after the fact

Harvest converts a local Codex JSONL session into a LIGHT-style vault run:

- `findings/harvest.md` contains the last user-visible answer, edited file names found in `apply_patch` calls, and source-tool events with transcript line pointers.
- `synthesis.md` contains the last substantial assistant answer.
- `lineage.json` and gzipped transcript copies preserve provenance.
- No claims are authored automatically; the doctor can mine candidates later.

## Commands

Harvest the newest Codex session whose `session_meta.cwd` matches the workspace:

```bash
node "$SKILL_DIR/scripts/vault-harvest.js" --latest --cwd "$PWD" --vault "$VAULT"
```

Harvest a known session ID or transcript path:

```bash
node "$SKILL_DIR/scripts/vault-harvest.js" <session-id-or-jsonl-path> --vault "$VAULT" --topic <slug>
```

`CODEX_SESSIONS_DIR` overrides `~/.codex/sessions` for tests or nonstandard storage.

Harvest is idempotent by session ID. Subagent transcripts are discovered by matching `session_meta.parent_thread_id` to the parent session ID. Unknown transcript records are skipped; reasoning and raw tool outputs are never copied into the digest.

This plugin does not install an automatic task-stop hook. Harvest only when the user asks to save recent work or when a vault recall gap points to a known session.
