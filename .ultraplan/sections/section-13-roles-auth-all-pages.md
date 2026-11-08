# Section 13: Auth, role access and every missing page

## Overview
Make every role fully usable: one permission matrix shared by the API and the web, route guards for all four roles, session handling (login, logout, expiry), and the missing pages: admin audit log and user list, intern session history, nephrologist baseline history, nurse notes and follow-ups, profile and logout, and the not-found and forbidden pages.

## Risk: [red] - authorization is a clinical-safety rule; touches API and web together

## Dependencies
- Depends on: 01 · Blocks: 04, 05, 06, 07, 12 · Week 1-3

## TDD Test Stubs
- Test: [AUTHZ-MATRIX] nurse cannot open clinical settings, nephrologist cannot train on the bench, admin cannot open patient data (devices are viewable by nurse and nephrologist, calibration admin only), intern only the bench
- Test: [AUTHZ-MATRIX] each web route allowed or refused exactly like its API route
- Test: logout clears the session and a protected page then redirects to login
- Test: a forbidden role sees a French forbidden page, not a blank screen
- Test: [PSEUDO-SCAN] audit and user pages show no personal data (email shown as role label only where required)
- Test: [UC8] notes and follow-up intents list loads for the nephrologist and is refused for the nurse

## Tasks

<task type="auto" id="13-01">
  <name>One permission matrix</name>
  <files>docs/AUTHZ.md, apps/web-nextjs/src/libs/auth, apps/api-nestjs/src/common</files>
  <action>Write the role x route x action matrix once, expose it as shared data, and make the web guard and the API roles read the same table.</action>
  <verify>pnpm --filter @dsfav/api test && pnpm --filter @dsfav/web test</verify>
  <done>both sides agree on every route</done>
</task>

<task type="auto" id="13-02">
  <name>Web route guards for four roles</name>
  <files>apps/web-nextjs/src/proxy.ts, apps/web-nextjs/src/libs/auth/session.ts</files>
  <action>Replace the intern-only rule with the full matrix; redirect disallowed roles to their home; hide navigation links the role cannot use.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tagged matrix test green</done>
</task>

<task type="auto" id="13-03">
  <name>Session lifecycle</name>
  <files>apps/web-nextjs/src/app/api/session, apps/web-nextjs/src/components/shell</files>
  <action>Logout, session expiry banner, profile menu (role label and logout), forbidden and not-found pages in French.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>tests green</done>
</task>

<task type="auto" id="13-04">
  <name>Admin pages: audit log and users</name>
  <files>apps/web-nextjs/src/features/admin, apps/web-nextjs/src/app/(clinic)/admin, apps/api-nestjs/src/modules/audit</files>
  <action>Audit log table with filters (action, entity, date) and a users list showing role and status only. New read routes added to the contract first.</action>
  <verify>pnpm --filter @dsfav/api test && pnpm --filter @dsfav/web test</verify>
  <done>admin sees both pages, other roles get 403</done>
</task>

<task type="auto" id="13-05">
  <name>Nurse, nephrologist and intern pages</name>
  <files>apps/web-nextjs/src/features/notes, apps/web-nextjs/src/features/baseline-history, apps/web-nextjs/src/features/bench-history</files>
  <action>Nephrologist only: notes and follow-up list, and baseline versions history with reasons (pre-dev/09 section 10: the nurse has no notes access). Intern: own bench sessions with concordance result after reveal.</action>
  <verify>pnpm --filter @dsfav/web test</verify>
  <done>each role has its full set of pages</done>
</task>

<task type="auto" id="13-06">
  <name>Per-role end-to-end</name>
  <files>e2e/tests/roles.spec.ts</files>
  <action>One Playwright journey per role: login, home, each allowed page loads, each forbidden page refuses, logout.</action>
  <verify>pnpm e2e</verify>
  <done>four role journeys green</done>
</task>
