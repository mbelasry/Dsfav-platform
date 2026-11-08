# Section 01: Backlog, contract gaps and hub hygiene

## Overview
Close the contract gaps found in v1 and tidy the hub: GET notes route, sync-failure and continuity fields in the device summary, retry route, commit-message cleanup, acceptGate back to enforce.

## Risk: [green] - small known gaps, all listed in docs/BACKLOG.md

## Dependencies
- Depends on: none · Blocks: 02, 04 · Week 1

## TDD Test Stubs
- Test: [UC8] GET /patients/{id}/notes returns notes newest first, 403 for intern
- Test: [UC12] device summary exposes lastSyncAt, failedCount, continuity
- Test: [NO-LOSS] retry of a FAILED sync item re-processes it once (idempotent)
- Test: [PSEUDO-SCAN] still passes after the schema change

## Tasks

<task type="auto" id="01-01">
  <name>Contract first: notes, summary fields, retry route</name>
  <files>pre-dev/05-api-contracts/openapi.yaml, apps/api-nestjs/prisma/schema.prisma</files>
  <action>Add the three missing contract items and the migration in one change, then regenerate shared-types. Never hand-edit src/generated.</action>
  <verify>pnpm contract</verify>
  <done>contract valid, migration applied</done>
</task>

<task type="auto" id="01-02">
  <name>Implement the routes, tests first</name>
  <files>apps/api-nestjs/src/modules/patients, apps/api-nestjs/src/modules/devices</files>
  <action>Write the four tagged tests red, then implement notes read, summary fields and the retry route with the roles of the authz matrix.</action>
  <verify>pnpm --filter @dsfav/api test</verify>
  <done>all API suites green</done>
</task>

<task type="auto" id="01-03">
  <name>Hub hygiene</name>
  <files>docs/BACKLOG.md, docs/DECISIONS.md</files>
  <action>Set acceptGate to enforce, confirm one perch task runs, close resolved backlog items, record D-012.</action>
  <verify>node .agent-hub/hub.mjs status</verify>
  <done>backlog items closed or re-dated</done>
</task>
