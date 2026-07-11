# codex-re-searcher

Research that Codex can recall, verify, correct, and build on later.

Most research workflows treat the final chat answer as the artifact. Re-searcher keeps the useful evidence around: source extracts, raw findings, synthesis, dated claims, corrections, provenance, and git history.

## Recall before re-deriving

Every reusable research task starts by searching the local vault. A full hit can answer immediately without new agents or browsing. A partial hit carries its claims and gaps into a new run. Stored claims are always treated as dated statements to spot-check, never as permanent truth.

Recall surfaces staleness, contradictions, aliases, and nearby topics instead of quietly choosing whichever record is most convenient.

## Three research depths

- **QUICK** handles one-off lookups with current web sources. It does not create a run or write to the vault.
- **LIGHT** saves a focused, reusable investigation with minimal overhead and no premature claim authoring.
- **FULL** splits broad comparisons or deep landscapes into bounded subagent roles, checks that every promised finding landed, synthesizes in the main task, and verifies staged claims against cached source text.

The second meaningful question on a topic is treated as reuse evidence, so an earlier QUICK answer can become a proper vaulted investigation when it starts to matter.

## Source and claim integrity

`vault-fetch.js` stores an extracted source alongside raw bytes and extraction metadata. Claims can be promoted only when their quoted text can be found in the cached extraction. Failed verification is downgraded or quarantined rather than hidden.

The claim registry is append-only. Corrections are explicit events:

- **supersede** when a better claim replaces an older one;
- **retract** when a claim should no longer be served;
- **contradict** when both dated claims remain relevant until a human resolves them.

## Local research vault

The default vault lives at `~/research-vault` and is initialized as its own git repository. It contains topic runs, cached sources, claims, metrics, generated views, profiles, attachments, and correction history.

The included tools can:

- search by topic, aliases, and historical date;
- harvest an explicit Codex session from `~/.codex/sessions`;
- run deterministic integrity and quality sweeps;
- generate current topic and dashboard views;
- redact sensitive stored material safely;
- export a topic with its extracts and links.

Transcript harvest is explicit. The plugin does not install a hidden task-stop hook.

## Install

```bash
codex plugin marketplace add waltwildwest/codex-re-searcher
codex plugin add re-searcher@codex-re-searcher
```

Start a new Codex task after installation.

You can also install Re-searcher from the broader [codex-toolkit](https://github.com/waltwildwest/codex-toolkit) marketplace.

Node.js is required for vault operations. A QUICK web answer can still proceed without it.

## Use

```text
$re-searcher What is the current state of local-first AI memory tools?
```

```text
$re-searcher Recall what we previously found about MCP authentication.
```

```text
$re-searcher Save this research.
```

On first reusable research, Re-searcher asks before creating the vault. Writes outside the active workspace may require a scoped Codex approval.

## Test

```bash
./run-tests.sh
```

The offline suite uses temporary vaults and Codex transcript fixtures. It makes no live model or web calls and does not touch the real vault or session history.

MIT licensed. See [LICENSE](./LICENSE).
