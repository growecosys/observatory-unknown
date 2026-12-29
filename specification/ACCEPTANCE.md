# Acceptance criteria

P0 release gates (must be tested in real application, not just static prototype):
- Create a private question and revise it; old revision remains addressable; stale write rejected.
- Add a hypothesis with explicit rejection criterion, link inspected and unverified evidence, display contradiction alongside support. Editing claim creates new revision; old evidence not silently promoted.
- Import OBS-0001; 54 rows, 31 regions at n=6, 256 at n=10; imported != independently reproduced; no novelty claim. Artifact hash matches manifest.
- Reviewer can challenge result, record response and leave dissent. Agent cannot approve own scientific claim or publish. Human reviewer conflict policy tested.
- Contribution can be proposed, confirmed, contested and corrected without silent attribution rewrite. Human source and computational contributions distinguished. Unconfirmed names and private text omitted from public export.
- Cross-workspace reads, writes, search, relation linking and artifact download denied. Unauthorized export and privilege escalation denied. Browser contains no secret. Test malicious Markdown/HTML and prompt injection handling.
- Close only with documented reason and appropriate human decision; allow inconclusive closure; reopen without erasing prior history. Record audit event transactionally. No automatic discovery badge.
- Export and reimport in test workspace preserves revision IDs, typed links, artifact hashes, epistemic statuses and constraints; fails clearly on missing or altered artifact. No path traversal on ZIP import.
- Persistent after reload/restart. Empty, error, loading and permission states implemented; responsive UI and accessible labels/table graph alternative.
- No buttons pretending to search, run or deploy when adapters disabled. Mark not implemented explicitly.

Evaluation: run unit, integration and browser end-to-end tests; supply exact commands, outputs, pass/fail counts and known gaps. Reference validator only checks seed/schema/pilot artifacts and is not a substitute for production tests. Verify local or deployed URL only after successful request. No real-world publication before owner consent.
