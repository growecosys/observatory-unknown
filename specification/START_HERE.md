# Observatory of the Unknown — Implementation handoff v0.2
2026-12-06 | Proposed design, private by default | Language of the product: English (localizable).

## Mission
Organize unresolved questions as durable, inspectable research objects. Convert intuitions into testable hypotheses, record evidence and counterevidence, run reproducible tests, recognize individual contributions and expose uncertainty. Optimize for detecting false discoveries rather than producing a high volume of discoveries.

## Instructions to the implementation agent
Build a functional, persistent MVP using this directory as the source of truth. First inspect the target repository and runtime, reuse existing components and conventions, and report any incompatibilities. Read PRODUCT.md, ONTOLOGY.md, PROTOCOL.md, BUILD.md, GOVERNANCE.md and ACCEPTANCE.md. Use schema.sql and seed.json as a runnable reference, not a requirement to use SQLite in production. Preserve the seed's epistemic labels. Copy the pilot files as immutable initial artifacts. Run `python validate.py` before implementing. Implement actual CRUD, permissions, state transitions, evidence links, reviews, provenance and export; do not substitute static mockups. If a capability cannot be implemented, mark it explicitly unavailable. Do not pretend to run experiments, browse literature, verify identities, or deploy. Do not send private content to any external provider without explicit consent.

## Deliverables
1. Working application in the target environment, with persistence and a private workspace.
2. A full research case OBS-0001, with preserved source material and exact seed labels.
3. Automated tests and a short implementation report (actual tests, known defects, deployment URL only if verified).
4. A downloadable, machine-readable research object export.
5. Instructions for running locally and updating the schema, environment variables and security boundaries.

## Non-negotiable
No automatic declaration of scientific novelty. No fake references, fake execution, invented attribution, autonomous public posting, financial promises or assumed institutional endorsement. A language model is a computational contributor, not an accountable human author. Do not infer consent from conversation participation. No blockchain, token, marketplace, social feed or graph database dependency for MVP. No arbitrary code execution in web process. No open registration until access controls are tested.

## Build priority
First: end-to-end vertical slice of OBS-0001. Second: generalize to additional questions. Third: optional search and isolated experiment adapters. Fourth: interoperability and collaborative pilots. Prefer working smaller scope over simulated full scope.

The attached specification is a proposed implementation design, not evidence of scientific novelty or an already deployed application. Product name, hosting, licensing, public governance and institutional ownership remain provisional.
