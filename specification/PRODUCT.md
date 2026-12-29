# Product specification

## Problem and falsifiable product thesis
Research tools often center documents, outputs or conversations. We hypothesize that question-centered workflows with typed evidence, versioned hypotheses, recorded dissent and provenance reduce lost reasoning and unsupported claims relative to ordinary notes or chat. This is a product hypothesis, not a validated market gap. Compare against existing research notebooks, literature managers, knowledge graphs and open science registries before scaling.

## Users and jobs
- Investigator: capture a question, operationalize it, inspect evidence, run tests and revise.
- Contributor: add a bounded contribution, see attribution and contest mistakes.
- Reviewer: inspect original evidence, challenge inference and request changes.
- Steward: maintain access, consent, exports, correction and deletion policies.
- Computational agent: propose structured additions and execute permitted actions; cannot approve its own scientific claims.

## Navigation
Home / Questions / Evidence / Experiments / Reviews / Contributions / Settings. Home shows active investigations, blockers, unresolved objections and recent changes, not a gamified discovery count. Each question detail has Overview, Claims & hypotheses, Evidence, Experiments, Review, Provenance, Export. A graph is a secondary view; provide equivalent accessible table. Use a neutral, editorial, high-contrast visual language, restrained color, mobile usability, no fake metrics.

## Five capability modules
1. Unknown Graph: typed question relations (depends_on, overlaps, contradicts, derives_from). A missing answer is not necessarily an open scientific problem; allow known answers and closed questions.
2. Precedent Engine: manual source ingestion first; record exact query, database, time, inclusion criteria, screening and limits. AI search outputs are unverified leads until checked. Distinguish explicit counterexample from absence of results.
3. Experimental Sandbox: first import and inspect artifacts and run metadata. Later execute only approved isolated tasks. Separate planned protocol from actual run, record deviations.
4. Intellectual Provenance: contributor identities, contribution records tied to revisions, roles, source, timestamp, consent, contestation and export.
5. Adversarial Review: structured objections, severity, disposition, independent human approval where required; counterevidence remains visible after resolution.

## Core journey
Create private question -> capture original wording and source -> classify claims -> search precedents -> preregister hypothesis/test with rejection criterion -> execute or import result -> link evidence in both directions -> critique -> revise or close -> export reviewed snapshot. Reopen on new evidence. No automatic confirmation based on a single experiment. All state-changing actions record actor and event.

## MVP priorities
P0: persistence, private workspace and authorization, question lifecycle, claims, hypotheses, source/evidence records, experiment plans and run imports, contribution review, typed links, audit trail, export, OBS-0001 seeded end-to-end. P1: full-text search, interactive graph, comparison of revisions, source adapter, bounded AI suggestions. P2: isolated execution, interoperable PROV-O and RO-Crate export validation, multi-workspace collaboration. P3: public registry, verified identity/ORCID optional, independent review network, formal governance. External AI/search execution off by default. No public homepage containing research data by default.

## Validation plan
Pilot with OBS-0001 plus two dissimilar cases chosen by owner (one known-answer question and one empirically unresolved question). Compare with ordinary research workflow. Record time to locate original source, reconstruct inference, reproduce experiment and identify contradiction; measure proportion of empirical claims with inspected sources; track false attribution and unsupported novelty claims (target zero). Initial targets: all seeded claims traceable to a source or explicitly labeled unsourced; all experimental claims link to a run; export can be reimported without losing IDs/revisions; independent reviewer can recover result from artifacts. These are acceptance targets, not observed outcomes.
