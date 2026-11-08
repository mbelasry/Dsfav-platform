# Section 11: Academic dossier, poster and demo video

## Overview
One French report per work package (LT-11 onward), a one-page poster, a 3 minute demo video script with a recording checklist, and the what-is-proven page for the jury.

## Risk: [green] - writing work, runs in parallel all month

## Dependencies
- Depends on: none · Blocks: 12 · Week 1-4

## TDD Test Stubs
- Test: pnpm academic builds every PDF without error
- Test: each report cites a source for every number
- Test: the poster states the disclaimer and the synthetic-data limit

## Tasks

<task type="auto" id="11-01">
  <name>Weekly reports</name>
  <files>docs/academic</files>
  <action>Write LT-11 to LT-16 as each section closes; update the summary table.</action>
  <verify>pnpm academic</verify>
  <done>PDFs built</done>
</task>

<task type="auto" id="11-02">
  <name>Poster and video script</name>
  <files>docs/academic/poster, docs/academic/video</files>
  <action>One page: architecture, results, limits; video script with the 8-step demo.</action>
  <verify>ls docs/academic</verify>
  <done>files present</done>
</task>
