# Implementation verification

The five foundations have working persistent paths. All automated checks below used the production request handler with the local SQLite adapter and temporary databases. The browser check used a separate local preview database. No QA records were inserted in the hosted workspace.

| Command or check | Observed result |
|---|---|
| python3 specification/validate.py | PASS. 21 objects/revisions, 23 relations, original artifact hashes, foreign keys, immutable revision check, cross-workspace link rejection and 54 imported CSV rows. |
| npm test | 10 integration test cases passed, 0 failed. See tests/acceptance.test.mjs for the assertions. |
| node --check dist/server/index.js and node --check src/client.js | Completed successfully. |
| Browser acceptance | Opened OBS-0001 in Research desk. Created a private QA question, saved it, reloaded, searched the register and recovered it. |

The integration suite covers seed equality, four original SHA-256 digests, region counts, revision history after database reopen, stale writes and request replay, evidence both for and against a claim, required rejection criteria, source status, recorded dissent, human conflicts, computational permissions, revisioned personal attribution, workspace isolation, revoked access, closure and reopening, audit, ZIP restore, malformed archives, actual artifact uploads, retrospective preregistration denial and inert handling of untrusted content.

Original pilot validation checks the 54 imported rows, their entropy bounds, and the reported means. It does not rerun the original Shapely experiment. The results retain their imported status. No literature source in the seed was independently inspected for this delivery.

## Verified boundaries and remaining work

- Browser testing covered a desktop creation/reload/search journey. Every permission permutation, screen reader, device width and browser was not independently exercised.
- Hosted delivery is owner-only. Role and conflict behavior were tested with distinct identities in the integration harness. A second person or autonomous model did not participate in a live deployment test.
- Search is manually recorded. Isolated execution, external search/model adapters, systematic literature review and independently assessed novelty are unavailable.
- Qualified CRediT mappings, RO-Crate profile validation, external identity verification, public release and consented publication workflows remain unavailable. All exports are private.
- Historical dissent and source material remain readable. Correcting research normally appends a revision. Privileged privacy erasure and coordinated deletion of prior exports remain administrative work.
- The archive reader supports Observatory stored ZIP entries and bounded case sizes. It does not ingest general-purpose compressed archives. Hash checks detect damage relative to the supplied manifest and do not authenticate who produced an archive.
- The original pilot reports its software environment incompletely. The attached requirements file is preserved as supplied. Neither a deployment nor a passed application test provides an independent scientific replication.
