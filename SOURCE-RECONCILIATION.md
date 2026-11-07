# DSFAV Source Reconciliation

The original unified file was treated as the source of truth for the normalized package. It contained three different deliverable types:

1. Pre-development phase documents.
2. App Design Prompt Factory artifacts.
3. Implementation examples and a packager script.

The normalized package separates those concerns into `pre-dev/`, `artifacts/`, and `artifacts/implementation-reference/`.

## Decisions made during normalization

- Combined PRD/SRS content was preserved in `pre-dev/02-PRD.md`; `pre-dev/02-SRS.md` is the stable SRS entry point.
- The user-story and C4 component sections that appeared later in the source were promoted to their own phase files.
- The OpenAPI block was extracted into `pre-dev/05-api-contracts/openapi.yaml`.
- The Prisma, UI, embedded, and runtime blocks were retained as reference documents rather than silently presented as production-ready code.
- Missing market, competitive, and financial evidence was documented as open work instead of being fabricated.
- Source credentials were excluded from the normalized package.

