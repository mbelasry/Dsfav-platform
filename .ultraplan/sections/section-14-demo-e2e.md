# Section 14: Demo script end to end + full stack run (v1 gate)

## Overview
The v1 acceptance test: the 8-step demo script plus the bench scenario, as Playwright tests driving the real stack with the simulator, from a clean database, with one command.

## Risk: [yellow] - integration surprises surface here

## Dependencies
- Depends on: all · Blocks: 15 · Batch E

## TDD Test Stubs
- Test: demo steps 1-8 (`pre-dev/10-build-plan.md` §8), one test each, tagged with their UCs
- Test: bench scenario (UC10, UC11)
- Test: traceability matrix shows UC1-UC13, G1-G9, NO-LOSS, PSEUDO-SCAN, AUTHZ-MATRIX, DISCLAIMER all PASS

## Tasks

<task type="auto" id="14-01">
  <name>One-command stack</name>
  <files>docker-compose.yml, docker-compose.override.yml, package.json (root scripts via orchestrator), README.md</files>
  <action>`pnpm demo:up` = compose up postgres + migrate + seed + api + dsp + web (dev mode, ponytail: production images are v1.1). `pnpm demo:reset` = drop and reseed. README: 10-line quick start, seeded accounts, simulator commands.</action>
  <verify>fresh clone → pnpm install → pnpm demo:up → http://localhost:3000 login works</verify>
  <done>documented and reproduced once by the orchestrator</done>
</task>

<task type="auto" id="14-02">
  <name>Demo e2e suite</name>
  <files>e2e/tests/demo.spec.ts, e2e/tests/bench.spec.ts, e2e/playwright.config.ts</files>
  <action>Use `localhost` (not 127.0.0.1). Simulator started per test with the scenario flag. Step 8 kills the API connection mid-upload (route abort), checks the item is queued, restores, checks one stored session.</action>
  <verify>pnpm e2e → all green; pnpm visual:gen → traceability all PASS</verify>
  <done>tag v1.0.0-demo on the merge commit after the user's yes</done>
</task>
