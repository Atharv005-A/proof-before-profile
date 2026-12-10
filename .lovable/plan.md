# SkillProof: plan for the full feature list

Your list has about 30 features. This plan groups them into five stages, built in this order, so the demo path (employer side) works first and each stage leaves the app usable.

## Where the app stands today

Confirmed in the project:

- Candidate test works: four built-in languages, read-aloud of the brief, code tests with edge cases, live tracking of typing, pastes, corrections and leaving the window, and a shareable proof record.
- Behind the scenes, blind scoring (tests plus AI rubric), integrity flagging, human review, shortlisting, identity reveal and a bias audit by college tier already have their server logic. Names and colleges are stored apart from the work and scores.
- Sample candidates are already seeded.
- The employer page is only a stand-in that says "not built yet". There is no employer sign-in screen.

## Stage 1 — Employer side (the demo core)

- Employer sign-in and sign-up with email and password and Google, collecting name and company.
- Dashboard with blind ranking: candidate codes only, score, tests passed, status (eligible, held for review, below the bar).
- Pedigree Delta view: split screen with "Resume ranking" (ordered by college tier) on the left and "Blind ranking" (ordered by skill) on the right, with lines or arrows showing who rises and who drops.
- Evidence card as a side drawer: skill score, rubric breakdown with AI comments, process trace graph over time, the candidate's explanation, and a one-line fit rationale.
- Human review queue: flagged work with the exact reason (for example "412-character paste at 04:10"), the reviewer can clear or confirm and adjust the rubric score. Nothing is auto-rejected.
- Shortlist on evidence, then "Reveal identity" only for shortlisted work, with a permanent reveal log (who, which candidate, when) shown on an audit tab.
- Bias audit page: bar charts of score spread, pass rate and shortlist rate by college tier and by test language.
- Four clearly labelled demo profiles: Strong Tier-3, Weak Tier-1, AI-Cheater, Average.

## Stage 2 — AI evaluation engine

- Job description to task: the employer pastes a job description and the AI drafts a 20-minute task with brief, starter code and test cases; the employer edits and publishes it. Candidates open a task by its link.
- Weighted rubric: AI proposes criteria and weights (for example Logic 50, Code quality 30, Explanation 20); the employer adjusts weights, which must total 100.
- Gold-standard calibration: the employer scores a reference answer; the gap between their score and the AI's is stored and shown, and the employer's scoring is passed to the AI as an example for that task.
- Structured scoring: each AI score comes back as score, confidence and feedback per criterion; low confidence sends the work to human review.
- Explain-back: after submitting code, the AI writes 2–3 questions about that candidate's own code; the answers are compared with the code to give an Authenticity Score, shown on the evidence card and used as a flag reason when it contradicts the code.

## Stage 3 — Candidate experience on phones

- Offline drafting: code and answers are kept on the device as the candidate types and restored after a lost connection or reload; submission waits and retries when the connection returns, with a clear "offline — your work is saved" notice.
- Install to home screen and fast loading on slow networks, using the platform's safe install setup (works on the published site, not in the preview).
- Spoken answers: record an explain-back answer by voice in the chosen language and have it transcribed, with typing always available.
- Editor polish for small screens: larger tap targets, sticky run/submit bar, focus mode that hides the brief.

## Stage 4 — Connections for other systems

- A read-only connection for applicant tracking systems: each employer gets their own key to fetch blind results and shortlist status for their tasks. Identity is returned only for candidates already revealed.
- Tamper-evident proof: each proof record keeps a fingerprint of the work, and the proof page can re-check it.

## Stage 5 — Pitch material (no new mechanics)

- Roadmap section on the home page: voice-only tests for non-tech roles, Rings (RP-4) proof records, and the first-100-candidates pilot plan.
- README with architecture and demo script.

## What will differ from your list, and why

- **Bhashini** (live translation, native voice-to-text): waits on your Bhashini API key. Until then the four languages stay built in, read-aloud uses the device voice, and spoken answers are transcribed by the app's built-in AI.
- **Judge0 / Docker sandbox**: needs a Judge0 account and key. Until you provide one, code keeps running in an isolated area of the candidate's browser with no network access, and the server re-scores from the recorded results. I will keep the code-running step swappable.
- **Bias audit by gender**: the candidate form does not ask for gender today. I will audit by college tier and language only, unless you want an optional gender question added.
- **"Cryptographic" identity vault**: identity is kept in a separate locked store that scoring never reads, rather than encrypted with keys.
- **Workday / Lever**: a general connection they can call, not ready-made plug-ins for each product.
- **Voice-only assessments and Rings integration**: shown as roadmap for the pitch, not built.

## Technical details

- Stage 1 UI: replace `src/routes/employer.tsx` stand-in with an `_authenticated` layout (`/employer`, `/employer/review`, `/employer/audit`), add `/auth`; reuse existing server functions `listSubmissions`, `reviewSubmission`, `setShortlist`, `revealCandidate`, `getBiasAudit`. First step: verify existing RLS, the seeded rows and whether a reveal log exists by querying the database; add a `reveal_log` table only if missing. Charts with Recharts; drawer with the shadcn Sheet.
- Pedigree Delta: pure function in `src/lib/scoring.ts` (`legacyRank` by tier then synthetic GPA proxy vs `rankCandidates`), with a unit test. Tier is read server-side and returned only as rank movement, never beside a name before reveal.
- Stage 2 data: new `tasks` table (brief, starter code, tests, rubric weights, calibration, owner), `submissions.task_id` already exists; new nullable columns for explain-back questions, answers, authenticity score and AI confidence. Additive migrations only.
- AI calls: `streamResponse` from `@lovable.dev/ai-gateway` on `openai/gpt-6-astra` with strict JSON schema output, server functions only; transcription with `openai/gpt-transcribe`.
- Scoring rules (weights total 100, low confidence routes to review, authenticity flag) get unit tests in `src/test`.
- Stage 3: follow the PWA skill (manifest plus guarded service worker, never registered in preview); offline drafts are a device-side buffer only, the server record stays the source of truth.
- Stage 4: `src/routes/api/public/v1/*` with per-employer hashed API keys verified in the handler.
- Candidate interaction stays in the dedicated `candidate-assessment` component per AGENTS.md.

## Optional ideas

- Optional gender question for the bias audit.
- Webcam face check (was on the earlier roadmap, not in this list).
