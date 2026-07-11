---
name: re-searcher
description: "Research with a persistent local vault: recall prior findings first, classify quick versus reusable work, cache source extracts, verify quotes, track dated claims, and preserve results in git. Use for requests to research, investigate, look up, compare from sources, assess the current state of a topic, recall earlier research, save a research answer, correct a stored claim, audit the vault, or export findings. Browse for current facts; do not use the vault as unquestioned truth."
---

# Re-searcher

Follow this state machine: `RECALL → CLASSIFY → RUN → PERSIST → ANSWER`. The QUICK path skips persistence unless the user later asks to save it.

Resolve `SKILL_DIR` to the directory containing this `SKILL.md`; scripts live in `$SKILL_DIR/scripts/`. Resolve `VAULT` as `${RESEARCH_VAULT_DIR:-$HOME/research-vault}`. Re-establish both values in every shell call.

Scripts enforce integrity rules. Surface non-zero exits and warnings; do not improvise around them. Node.js is required for vault operations, but a QUICK answer can still proceed without it.

## First contact

If reusable research needs a vault and it does not exist, ask once before creating it:

```bash
node "$SKILL_DIR/scripts/vault-init.js" --vault "$VAULT"
```

Do not silently create a vault. The active Codex sandbox and approval policy govern writes to the vault; do not edit global permission configuration on the user's behalf.

## 1. Recall first

Skip only when the user explicitly requests fresh research.

```bash
node "$SKILL_DIR/scripts/vault-search.js" <term> <synonym> --vault "$VAULT" --project <cwd-dirname>
```

Use two to four nouns and likely aliases.

- Exit `0`: serve a full hit immediately, or carry partial claims and gaps into new research. Treat stored claims as dated statements to spot-check, not final truth. Follow staleness and contradiction warnings.
- Exit `2`: treat as a miss. If a near-match appears, ask whether it is the intended topic and learn a confirmed alias with `--add-alias`.
- Exit `1`: surface the vault error and offer initialization or repair.

## 2. Classify

Choose depth without blocking the user:

- QUICK: one-off existence checks, a yes/no, one name, or a small factual lookup. Use two to four web searches/fetches, no agents, no vault run.
- LIGHT: a reusable single-axis question. Use zero or one subagent and roughly three to ten source calls.
- FULL breadth: compare several independent things. Use one subagent per one or two axes when parallelism helps.
- FULL depth: an open landscape, conflicting evidence, high stakes, or an explicit thorough request. Use three to five bounded subagents, never more than ten.

The second meaningful ask on the same topic is reuse evidence: upgrade QUICK to LIGHT. If a QUICK search becomes conflicted or high-stakes, disclose the upgrade and switch to LIGHT or FULL.

## 3. QUICK

Browse using the current environment's web/search tools. Batch independent searches when possible and stop once the question is answered. Lead with the verdict, cite sources inline, and end with exactly one line:

```text
(unvaulted — say "save this research" to keep it)
```

If no vault exists, use:

```text
(no research vault yet — say "set up the research vault" to start keeping findings)
```

## 4. LIGHT

1. Allocate a run:
   `node "$SKILL_DIR/scripts/vault-save.js" --new-run --topic <slug> --session <thread-id-or-anon> --vault "$VAULT"`.
2. Generate `plan.md` from `vault-init.js --template plan`; list one finding in its manifest even when researching inline.
3. Cache each cited URL with `vault-fetch.js <url> --vault "$VAULT"`. Exit `2` means low-confidence extraction: try a better URL or use the web tool and record that provenance gap.
4. Write `findings/<role>.md` from the finding template, plus a short `synthesis.md`.
5. Save with `vault-save.js <run-dir> --light --session <id> --vault "$VAULT"`. Do not author claims on the LIGHT path; the librarian mines them later.
6. Answer with the verdict and exactly the script's `provenanceLine`.

## 5. FULL

Read [full-path.md](references/full-path.md) before running a FULL investigation.

Core requirements:

1. Allocate the run and write `plan.md` before delegation. Its manifest is the completeness contract.
2. Give each subagent one objective, hard scope boundaries, an output finding file, the finding template, and a ceiling of twelve source calls. Require cached extraction for every cited source when possible.
3. Use parallel subagents only for independent axes. Keep synthesis and claim judgment in the main task. Use a cheaper model only when the subagent interface or a configured custom agent actually supports it.
4. Require agents to write full findings to their manifest files and return only a short summary plus path.
5. Gate with `vault-save.js --check-staging <run-dir>` and retry a missing/stub result once or record the gap.
6. Read finding files, write `synthesis.md`, then stage claims according to [claims.md](references/claims.md). Quotes must come from cached extracts you actually inspected.
7. Save the run and mention `claims: partial` if the save reports quarantined or downgraded claims.

## 6. Answer format

Lead with the verdict. For vaulted answers, append exactly one provenance line from the script. For QUICK answers, use inline links and the single unvaulted/no-vault line. Add extra lines only for meaningful anomalies: staleness, contradiction, partial claims, near-match recovery, staging gaps, or a depth upgrade.

## 7. Corrections, harvest, doctor, and export

- Correct claims: read [correct.md](references/correct.md), then append supersede/retract/contradict events with `vault-save.js --events`. Never edit claim history in place.
- Save the current/recent task after the fact: read [harvest.md](references/harvest.md), then use `vault-harvest.js --latest --cwd <workspace> --vault "$VAULT"`. Codex plugins in this repo do not install an automatic transcript hook; harvest is explicit.
- Audit: run `vault-doctor.js --vault "$VAULT"`, then follow [doctor.md](references/doctor.md) for model-assisted passes. Apply deterministic fixes before LLM judgment.
- Export: `vault-export.js <slug> --vault "$VAULT"`.
- Redact: use `vault-redact.js` rather than manually rewriting stored lineage.

Additional procedures: [claims.md](references/claims.md), [full-path.md](references/full-path.md), [correct.md](references/correct.md), [harvest.md](references/harvest.md), and [doctor.md](references/doctor.md).
