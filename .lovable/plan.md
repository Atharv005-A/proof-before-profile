# Proctored assessments and per-role workspaces

## What you will get

### For the candidate
1. **Permission screen before the test.** A clear list of what will be checked (camera, microphone, screen, full screen), what is saved (alerts and a few pictures) and what is never saved (video or audio recordings). The test starts only after the candidate agrees and each required check is running.
2. **Full-screen mode.** The test opens in full screen. Leaving full screen shows a warning with a button to return, and each exit is logged.
3. **Tab-switch detection.** Switching tabs, minimising the window or moving to another app is logged with the time and how long the candidate was away. This extends the window-focus tracking that already exists.
4. **Device detection through the camera.** The camera is checked every few seconds for a phone, a second laptop or tablet, a book, more than one person, or nobody in the frame.
5. **Eye movement.** The app tracks where the candidate is looking and logs it when they look away from the screen for more than a few seconds, repeatedly.
6. **Microphone.** The app listens for sustained speech or a second voice and logs the moments. No audio is saved.
7. **Screen sharing.** The candidate shares their whole screen. Stopping the share, or sharing only one window, is logged.
8. **A small status strip** during the test showing each check as active, so the candidate always knows what is running.

### For the employer
1. **Workspace and language per role.** In the assessment studio, each role gets:
   - a workspace type: Code editor, Terminal, or Database query box
   - a language: JavaScript or Python for the editor and terminal; SQL for the query box
2. **Proctoring switches per role.** Turn each check on or off (full screen, tab switching, camera device detection, eye movement, microphone, screen sharing), so a phone-friendly role can use fewer checks.
3. **Proctoring evidence in the evidence drawer.** A new section with each alert, its time, and the evidence picture taken at that moment. Alerts join the existing timeline.
4. **Review queue.** Serious proctoring alerts send the assessment to human review, the same way existing integrity flags do. An alert stays a question for a reviewer, never an automatic rejection.

## Decisions I made that you should know about
- **Faces are blurred in saved camera pictures.** Employers rank candidates blind, and a face picture would break that. The phone or second person stays visible; the candidate's face does not.
- **At most 8 evidence pictures per assessment**, small in size, taken only when an alert fires.
- **A check the device cannot run is recorded as "not available", not as cheating.** Phones cannot share their screen, and iPhones cannot go full screen. If the employer marked that check as required, the candidate is told to use a computer.
- **Terminal workspace** means the candidate writes a program, runs it from a command line inside the page, and sees its printed output; tests compare that output. It is not a full computer shell.
- **Java, C++ and other languages** are not included: they need the Judge0 service, which is still waiting on your credentials.
- **The built-in demo assessment** gets all checks switched on, so judges can see them without creating a role.
- **Proctored tests need a connection at the start** to load the camera checks. Offline drafting keeps working once the test has started.

## Build order
1. Workspace type, language and proctoring switches in the assessment studio, saved with each role.
2. Python and SQL running in the candidate's page, plus the terminal view.
3. Permission screen, full screen and tab-switch tracking.
4. Camera checks: devices, people in frame, eye movement, with face blurring.
5. Microphone and screen-share checks.
6. Saving alerts and pictures with the submission; evidence drawer section; review-queue rules.
7. Tests for the alert rules, then a full run as candidate and employer on desktop and phone sizes.

## Technical details

**Schema (one migration)**
- `assessment_tasks`: add `workspace text not null default 'editor'`, `code_language text not null default 'javascript'`, `proctoring jsonb not null default` (all six checks, each `off | optional | required`).
- `submissions`: add `proctoring jsonb` (nullable): per-check status (`active | unavailable | denied`), alert list `{t, kind, detail, snapshot?}`, summary counts.
- Private storage bucket `proctoring-evidence` (image/jpeg only, small size limit). No public or candidate read. Pictures are written by the server during submission and read by employers only through a server function that checks the caller can read that submission and returns short-lived signed links.

**Shared contracts**
- Extend `taskDraftSchema` in `src/lib/assessment-task.ts` with `workspace`, `codeLanguage`, `proctoring`; generation, editing, execution and submission keep using this one schema.
- Extend `submitInputSchema` with `proctoring` (alerts capped at 200, snapshots capped at 8, each a base64 JPEG under ~60 KB).
- New `src/lib/proctoring.ts`: pure function `analyzeProctoring(alerts, statuses, settings)` returning flags; `analyzeIntegrity` output and proctoring flags are merged in `createSubmission`. Thresholds live here as named constants.

**Proposed alert rules (high sends to review alone; two mediums send to review)**
- High: phone or second screen seen; second person seen; screen share stopped; face absent over 20 s in total.
- Medium: left full screen 2+ times; tab switches 3+ (existing limit); looked away over 5 s, 4+ times; sustained speech 3+ times.
- Required check denied by the candidate: test does not start. Unavailable on device: recorded, no flag.

**Candidate-side modules (browser only, loaded lazily, guarded for SSR)**
- `src/components/skillproof/proctor-gate.tsx`: consent and permission checks.
- `src/components/skillproof/proctor-monitor.tsx` + `src/lib/proctor/*`: fullscreen and `visibilitychange` listeners; camera loop using TensorFlow.js COCO-SSD for objects and people, MediaPipe Face Landmarker for gaze and head direction; Web Audio level analysis for speech; `getDisplayMedia` with a `displaySurface === 'monitor'` check.
- Snapshots drawn to a canvas, face box blurred, compressed to JPEG; held in memory until submit.
- `CandidateAssessment` stays the single interaction component and mounts the gate and monitor; both `/assess` and `/assess/$taskId` get them through it.

**Execution**
- `run-tests.ts` gains runners behind the same interface: Pyodide in a worker for Python, SQLite compiled for the browser for SQL (tests seed tables and compare result rows), and a stdin/stdout mode for the terminal workspace. Existing JSON test contract is kept; SQL and terminal tests store setup and expected output in the same `input`/`expected` fields.
- Calibration in the studio uses the same runners.
- The service worker does not cache model or Pyodide files.

**Employer side**
- `employer.tasks.tsx`: workspace, language and proctoring controls; `generateTask` prompt and JSON schema receive the chosen workspace and language.
- `evidence-drawer.tsx`: proctoring section with alerts and signed picture links.
- ATS export stays unchanged: no proctoring pictures leave the workspace.

**Tests**
- `src/test/proctoring.test.ts`: one test per alert rule above, plus "unavailable is not a flag".
- Extend `assessment-task.test.ts` for the new schema fields.

## Limits to be honest about
- Camera, gaze and voice checks are estimates and will sometimes be wrong, especially in poor light or with glasses. That is why they go to a human reviewer.
- A determined candidate can still use a second device outside the camera's view.
- All checks run in the candidate's browser, so a slow phone will check less often.
