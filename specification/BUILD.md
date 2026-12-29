# Engineering plan and API contract

## Architecture
Use target stack if viable; default TypeScript full-stack web app, PostgreSQL for hosted multi-user persistence, SQLite for local prototype, object storage for artifacts. No vendor mandate. Deploy separately from experiment runner. Browser -> authenticated server API -> authorization/service layer -> relational DB + artifact store. Optional job queue -> restricted worker. Search via DB full-text first. No LLM API required for core MVP. Configure secrets in server environment. Use migrations and reproducible seed command. Include backup and restore instructions.

## Data API (illustrative REST; equivalent server actions allowed)
GET/POST /questions; GET /questions/:id; POST /objects/:id/revisions with expected current version; POST /relations; GET /questions/:id/graph; POST /sources; POST /evidence; POST /experiments; POST /runs/import; GET /runs/:id/artifacts; POST /reviews; POST /contributions; POST /contributions/:id/confirm or contest; POST /questions/:id/transition; GET /questions/:id/export; POST /imports. Auth scope on every route. Use idempotency keys for mutations and imports; optimistic concurrency (409 for stale revision), validation (422), consistent authorization failures (403 or 404 without enumeration). Links resolve exact revisions and stay within workspace. Paginate lists; filter by lifecycle, epistemic state and type. Audit changes transactionally. Store timestamps in UTC; date-only provenance when exact time unknown. Use safe Markdown rendering with sanitization, not arbitrary HTML.

## Execution boundary
MVP imports existing artifacts only. Show imported / independently reproduced distinctly. No arbitrary Python in web server, no shell execution from prompts, no fake success. Future runner: explicitly approved allowlisted workflow, isolated ephemeral sandbox, deny network by default, bounded CPU/memory/time/storage, sanitized inputs, non-root, no secrets, captured logs, cancellation, checksums. Human approval for external requests; least-privilege credentials. Never run untrusted paper code without inspection and sandbox.

## Seed strategy
Load seed.json transactionally, stable IDs and original date-only provenance. Copy pilot directory into private artifact store, verify SHA256 manifest computed by validator. Seed source records explicitly unverified as literature leads where inspection is not recorded. Import existing 54-case result, label imported, retain limitations and do not relabel independent replication. Seed contributor human pseudonym and computational assistant; no public identity assumption. Seed is reproducible, not fabricated user activity. No default credentials. Create workspace owner via secure setup.

## Export
ZIP with manifest.json (schema version, stable IDs, revisions, relations, evidence, consent-filtered contribution and source records), artifacts/ with SHA256, README with reproduction steps and limitations. Export scoped to selected question and permission; include dependency links as redacted stubs if appropriate or omit explicitly. Round-trip preserves IDs, states and provenance. Use JSON not a PDF as primary portable format; optional human-readable report. Later generate validated RO-Crate / JSON-LD. Avoid claiming compliance until tested.

## Delivery stages
A. Reference data and migrations; real CRUD and auth.
B. Evidence, hypothesis, review, revision and consent workflows; case detail UI.
C. Import/export, audit and artifacts; tests and private deployment if authorized.
D. Search, graph and AI proposals with bounded budgets; run adapters only after security review.
For each stage report implemented / partially implemented / not implemented, actual test results and remaining risks. If deployment blocked, deliver local running code and reproducible instructions; never claim a URL was published without verification.
