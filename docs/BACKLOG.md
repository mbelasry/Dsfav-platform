# Backlog

Non-blocking items from reviews and setup. One line each: `- [area] item (source)`.

- [contract] Update openapi.yaml and prisma schema to canonical spec §6-7 (PROGRESS.md, M1)
- [pre-dev] Fill market, competition and business-case evidence (PROGRESS.md, phase 1)
- [pre-dev] Full reference for the "Nature Communications 2026" citation (canonical spec conflict 13)
- [hardware] H0: order parts, confirm ESP32-C3 flash size (build plan §2)
- [decision] Supervisor answers the 7 open decisions (canonical spec §13)
- [executors] claude-ds1/2/3 need DeepSeek balance top-up (ping 2026-11-07)

- **T-s01** (review review-T-s01-mw6jiz9n): The run prompt permits blocking only functional, accessibility, or visible layout defects after Rework sections exist. The requested OpenAPI and Prisma scan cases are present, and `name`/`in` are absent from property structural keys. I did not rerun tests.

- **T-s03** (review review-T-s03-mw6js9gb): [Certain] `session.ts` falls back to `usr-unknown` when a verified token has no `sub` or `id`; reject tokens without a pseudonymous ID. | [Certain] The login 401 test is tagged `[UC5]`, but the brief does not identify the relevant UC, so its traceability mapping remains unconfirmed. | [Certain] The gauge and status pill still use malformed-looking French labels in console output; the required byte check found no UTF-8 replacement characters, so this is not a confirmed encoding defect.

- **T-s01** (review review-T-s01-mw6k4lvi): Required proof reruns were blocked by read-only permissions: `pseudo-scan` could not write Jest’s temp cache, and `pnpm contract` could not write the generated API file.

- **T-s06** (review review-T-s06-mw6slc5a): [Likely] Scenario thresholds and frequencies are hardcoded in `scenarios.py`; AGENTS.md requires thresholds to come from configuration and be marked “à calibrer au banc.” The single-rework stop rule makes this non-blocking.
