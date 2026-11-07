# Phase 3 — Technology Stack Decisions

The selected stack and its rationale are documented in [`03-architecture-overview.md`](./03-architecture-overview.md), section 1. This entry point exists so stack decisions can be reviewed independently from the broader architecture and signal-processing flow.

## Decision review checklist

- Confirm ESP32-C3 sensor drivers and sampling rates against hardware datasheets.
- Confirm Next.js/NestJS/Python service boundaries and latency budget.
- Confirm PostgreSQL/TimescaleDB, Redis, and object-storage responsibilities.
- Record any changes as an ADR under [`03-ADRs/`](./03-ADRs/).
