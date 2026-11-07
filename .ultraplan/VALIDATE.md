# Traceability: requirement → section → test

| Requirement | Source | Section(s) | Proving test tag |
|---|---|---|---|
| UC1 capture 20-30 s | cahier, US-01 | 06, 08, 09, 14 | [UC1] |
| UC2 contact pressure | canonical §2 | 03, 08, 09 | [UC2] |
| UC3 repositioning, 3 attempts | canonical §2 | 07, 09 | [UC3] |
| UC4 arm motion rejection | US-02 | 02, 04, 08 | [UC4] [G3] [G4] |
| UC5 pseudonymous ID, confirm creation | ADR-004 | 05, 09 | [UC5] [PSEUDO-SCAN] |
| UC6 features | SRS | 02, 04, 07 | [UC6] [G1] [G2] [G8] |
| UC7 baseline 3 sessions, lock | ADR-003, canonical §4 | 02, 04, 07, 09 | [UC7] [G6] [G7] |
| UC8 history | US-04 | 07, 10 | [UC8] |
| UC9 unusual evolution, 2 consecutive | canonical §4 | 07, 10 | [UC9] [G7] |
| UC10 bench | US-05 | 12 | [UC10] |
| UC11 palpation vs measure, reveal rule | canonical §9, §11.2 | 12 | [UC11] |
| UC12 multi-device sync | US-06 | 11, 13 | [UC12] [NO-LOSS] |
| UC13 battery | US-03, canonical conflict 2 | 06, 08, 09 | [UC13] |
| Disclaimer everywhere | canonical §3 | 03, 07, 09, 10 | [DISCLAIMER] |
| Roles table | canonical §10 | 05 | [AUTHZ-MATRIX] |
| DSP < 1.5 s | NFR-01 | 02, 04 | perf test |
| Nothing lost | NFR-02 | 07, 11, 14 | [NO-LOSS] |
| Academic documentation per milestone | user request 2026-11-07 | 15 | report checks |

Excluded from v1 (user choice: scope "Demo + offline + bench"): real firmware (M8), bench calibration study (M9), clinical settings editing screen, refresh tokens. Tasks without a requirement: none.
