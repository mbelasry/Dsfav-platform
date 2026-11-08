# Section 09: Web capture screen (M5b)

## Overview
The nurse's screen (prompts V5 screen 01): choose patient, see pressure gauge, device card, protocol card, live dual waveform with motion masks, timer, then the result card in its states.

## Risk: [yellow] - real-time canvas + many states

## Dependencies
- Depends on: 03 (and 08 for live data; develop against a recorded WS fixture first) · Blocks: 14 · Batch C

## TDD Test Stubs
- Test: [UC2] start button disabled with reason text below 2.5 kPa and above 9.0 kPa
- Test: [UC3] rejected result shows « Mesure à refaire » and the cause; after 3 rejections « non exploitable »
- Test: [UC5] unknown code opens the confirmation modal
- Test: [UC7] BASELINE_BUILDING result shows « Référence n/3 » and no comparison
- Test: [DISCLAIMER] visible on the result card

## Tasks

<task type="auto" id="09-01">
  <name>Capture page layout and patient picker</name>
  <files>apps/web-nextjs/src/app/(clinic)/capture/page.tsx, apps/web-nextjs/src/features/capture/ui/{patient-picker,device-card,protocol-card}.tsx</files>
  <action>Server page + client island. Layout per V5 screen 01 rows. Tablet 1024×768 first, 48 px targets.</action>
  <verify>web tests + build</verify>
  <done>static states render</done>
</task>

<task type="auto" id="09-02">
  <name>Live stream island</name>
  <files>apps/web-nextjs/src/features/capture/{hooks/use-capture-socket.ts,ui/live-signal.tsx,ui/quality-card.tsx}</files>
  <action>WebSocket hook (reconnect with backoff), canvas waveform (two traces, hatched periwinkle band on masked seconds, 60 fps requestAnimationFrame, « Figer l’affichage » under reduced motion), timer, start/stop/retry, upload progress. Develop against a JSON fixture of recorded frames in features/capture/data/.</action>
  <verify>web tests (hook with mocked socket)</verify>
  <done>states a–h of V5 screen 01 reachable</done>
</task>

<task type="auto" id="09-03">
  <name>Result card states</name>
  <files>apps/web-nextjs/src/features/capture/ui/result-card.tsx (+ test)</files>
  <action>States d, e, f, g, i, j, k, m of V5 screen 01. Numbers from the API result only.</action>
  <verify>web tests</verify>
  <done>tagged tests green</done>
</task>
