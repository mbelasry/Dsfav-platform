# Section 12: Release, rehearsal and hardware order

## Overview
Final clean run of every suite, the 8-step demo rehearsed live, the context pack rebuilt, the v1.0 tag, and the hardware order checklist handed over.

## Risk: [green] - gate for the end of the month

## Dependencies
- Depends on: 03, 04, 05, 06, 07, 08, 09, 10, 13, 14 · Blocks: none · Week 4

## TDD Test Stubs
- Test: all suites green in one run
- Test: the e2e demo and the offline scenario pass on a fresh database
- Test: git tag v1.0 exists on a clean tree

## Tasks

<task type="auto" id="12-01">
  <name>Final verification</name>
  <files>docs/RELEASE.md</files>
  <action>Run every suite on a fresh database and record the numbers.</action>
  <verify>pnpm -r test</verify>
  <done>all green</done>
</task>

<task type="auto" id="12-02">
  <name>Tag and handover</name>
  <files>docs/RELEASE.md, docs/hardware/bringup.md</files>
  <action>Tag v1.0, rebuild PDFs and the context pack, hand over the hardware order list.</action>
  <verify>git tag -l v1.0</verify>
  <done>tag exists</done>
</task>
