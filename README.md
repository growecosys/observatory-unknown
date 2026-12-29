# Observatory of the Unknown

A private, question-centered research workspace. Start at Research desk, open OBS-0001, inspect the evidence graph and compare the original protocol, imported results and objection. In Intellectual Provenance, “Export private ZIP” downloads the selected case. Workspace settings provides the portable implementation to the original owner.

## Run locally

Use Node 24+, Python 3 and a modern browser. No npm packages, provider credentials or paid services are required.

```sh
python3 specification/validate.py
npm test
npm run dev
```

Open http://127.0.0.1:5173. PORT changes the port. OBS_DB selects the SQLite file (default .local/observatory.sqlite). OBS_LOCAL_ID selects the local investigator. The local adapter trusts the operating-system user, overwrites identity headers, and defaults to loopback. Use it on a trusted personal machine. For deployments, use the Worker with a trusted identity gateway. The Sites preview adapter has a separate managed-preview host mode.

## Research workflow

1. Create a question with its original wording or paraphrase, scope and limitations. The original wording is retained when revising. Use the question's lifecycle control to scope, investigate, send to review, close with rationale or reopen. Archiving is reversible.
2. Add an unknown with a resolution criterion. Classify claims independently by kind and evidence status. A hypothesis needs an alternative, rejection criterion and target claim revision.
3. Use Precedent Engine to record an exact search, its screening and limits. Add source records and record whether they have been inspected. Add evidence referencing a source or result, then link the evidence revision to a claim revision as support, challenge or context.
4. Record an experimental plan with controls, outcome and decision rule. Preregister the revision before recording runs. Import run metadata against an exact experiment revision. Attach original files (up to 120,000 bytes each), then add results. Human declarations of timing rely on contributor honesty. Historical pilot files download byte-for-byte.
5. Add an objection against a specific revision and record the response. Final dispositions require a human reviewer/owner with no recorded authorship conflict. An application cannot establish actual real-world independence.
6. Record a contribution to a revision. Only its authenticated contributor can confirm, correct or withdraw personal attribution. Other human contributors can contest. Historical seed actors have no assigned login. An imported attribution remains historical evidence. Computational members with editor permission can submit proposals only.
7. Export the private investigation ZIP. It includes versioned JSON, exact relations, relevant actors and audit, artifact bytes, reproduction notes and a JSON-LD provenance projection using W3C PROV vocabulary. Cross-question links are omitted and identified as such. Publication consent and rights remain unchanged. No public export exists.

## Architecture decisions

The scientific unit is a question. Workflow state, evidence status, claim kind, source inspection, attribution and novelty are independent. Activity records and observed results are distinct objects with revision-bound links. No automated scoring or novelty promotion. The supplied regenerative-economy essay informs this distinction; no additional ecological claims were seeded.

The Worker and local Node adapter share the same HTTP handler and domain rules. Hosted storage uses D1. Each workspace is an atomic versioned SQL row with a bounded JSON document, content-address-checked artifact bytes, append-only revision arrays, audit events and idempotency records. Optimistic compare-and-swap serializes edits and reports collisions. This design favors portability and atomic multi-record changes at pilot scale. The 1.5 MB workspace limit and whole-workspace reads make it unsuitable for large attachments or large teams. There is no graph database, remote model, client-side research database, analytics or external font service.

The managed identity gateway authenticates hosted requests and supplies the visitor ID. The private Site's first authenticated owner initializes the pilot. Other personal workspaces start empty. Membership is an additional per-workspace permission check. Creating a membership does not change the hosting audience. A steward can revoke membership while preserving attribution. Never expose the Worker behind a proxy that accepts client-supplied authentication headers. Keep the Site owner-only unless a separate sharing decision and identity review take place.

## Portability, recovery and migration

The authoritative archive is manifest.json. The provenance.jsonld projection represents acts of recording; recording metadata does not establish execution, endorsement or authorship. No RO-Crate certification, verified identity, novelty review or open license is claimed. Research rights are unspecified. All provided pilot provenance retains its original date precision.

To restore, create an empty private workspace in Settings, bookmark its address and use Restore private archive. Restore validates artifact digests, revision sequence and references, rejects duplicate object IDs and never extracts paths onto disk. Imported activity is identified as historical. A private export includes internal identities for the selected case. Only transfer it to authorized recipients.

For a complete local backup, stop the local process and copy the .local directory including SQLite sidecars. Restore it while stopped. For hosted recovery use owner ZIP exports per case; they omit membership and cross-case links. Full operational database backups, retention schedules and legal erasure require infrastructure administration. Append new schema-only migrations to drizzle in lexical order. The local adapter applies each once in a transaction. The Sites build ships migrations with the manifest. Never edit previously applied migrations.

## API

Authenticated GET /api/desk loads the current scoped records, revision history and actor role. POST /api/change takes JSON, header X-Observatory: 1, a UUID key, expected workspace rev and action. A record update also takes expected (current revision ID). Supply ?workspace= for a shared or secondary workspace. GET /api/artifact?id= returns original bytes after hashing. GET /api/export?q= returns an owner-authorized private archive. GET /api/software returns implementation source to the inaugural owner. See tests for executable request examples and VERIFICATION.md for the release boundary.
