# Proof Before Profile

Based on the problem statement for **Incursion 2027 – FH-4: Proof Over Pedigree**, here is a comprehensive breakdown of a suitable solution architecture, the tech stack to use, and how to build a winning prototype.

### 💡 Solution Architecture: The "SkillProof" Platform

The core idea is to decouple a candidate's *identity* from their *skills* during evaluation, and only use identity for the final, verified shortlisting. Here's a four-layer architectural blueprint:

1.  **Candidate Experience Layer (Accessible & Verifiable)**
    *   **Mobile-First PWA:** Develop a Progressive Web App that works on low-end phones and slow networks. It should be lightweight and cache essential data.
    *   **Multilingual & Voice-Enabled:** Integrate **Bhashini APIs** for Indian language interfaces (both text and voice). This allows candidates to read instructions and submit answers in their native language.
    *   **Proof-of-Work Record:** Create a unique, shareable digital record for each completed task. This could be a simple verifiable credential or a link to a portfolio dashboard that logs all submitted work and scores.

2.  **Assessment & Integrity Layer (The "Blind" Pipeline)**
    *   **Task-Specific Validation:** Instead of simple multiple-choice questions, design tasks that require candidates to produce artifacts (e.g., a code snippet, a document, a design file). Use sandboxed environments to run and evaluate code automatically.
    *   **Multi-Modal Proctoring:**
        *   **Keystroke/Mouse Dynamics:** Analyze typing rhythm and mouse movement patterns for anomalies.
        *   **Webcam/Mic Proctoring:** Use on-device AI (like TensorFlow.js) to detect multiple faces or suspicious audio without uploading raw footage, saving bandwidth.
        *   **Process Tracking:** For coding tasks, record the sequence of edits and commands, not just the final result.
    *   **Transparent Human Review:** When an AI model flags a submission as suspicious, it should be escalated to a human reviewer with a clear audit trail of the evidence.

3.  **Blind Evaluation Engine (The Core Innovation)**
    *   **Anonymization Gateway:** When a candidate submits an assessment, all personally identifiable information (PII) like name, college, and marks is stripped and stored separately. The evaluation engine only sees an anonymous "Candidate ID."
    *   **Rubric-Based Scoring:** Use a predefined, objective rubric to score the anonymized submissions. This can be augmented by an LLM (like Gemini) that has been prompted to evaluate against the rubric, but all AI-generated scores are reviewed and finalized by a human evaluator.
    *   **Bias Audit Module:** Implement a system that logs the scores and demographic data (anonymized) of all candidates. This data is then used to run a simple statistical bias audit (e.g., comparing the average scores of candidates from different college tiers) to ensure the scoring model is fair.

4.  **Employer Dashboard (Trust & Shortlisting)**
    *   **Evidence-Centric Shortlisting:** The employer sees a ranked list of anonymous candidates. For each candidate, they can view the **verified proof of work**: the completed task, the automated test results, the human reviewer's notes, and the integrity check summary.
    *   **Clear Rationale:** The dashboard should provide a clear, evidence-based reason for why a candidate is shortlisted (e.g., "Scored 90/100 on the React task, code passed all unit tests, keystroke analysis showed no anomalies").
    *   **"Reveal Identity" Button:** Only after the employer decides to shortlist a candidate based on skills, they can click a button to reveal the candidate's name and college, completing the "Proof Over Pedigree" journey.

---

### 🛠️ Recommended Tech Stack & Tools

Here's a practical tech stack you can use to build this in a 24-hour hackathon or a longer project.

| Layer | Category | Recommended Tools & Technologies | Why? |
| :--- | :--- | :--- | :--- |
| **Frontend** | Framework | **Next.js** (React) or **SvelteKit** | Great for building fast, SEO-friendly PWAs. Next.js has a huge ecosystem. |
| | Styling | **Tailwind CSS** | For rapid, responsive UI development. |
| | State Management | **Zustand** or **Redux Toolkit** | Manage the complex state of the assessment (timer, current question, proctoring flags). |
| **Backend** | Language | **Python (FastAPI)** or **Node.js (NestJS)** | FastAPI is excellent for AI/ML integrations. NestJS provides a structured architecture. |
| | Database | **PostgreSQL** | A robust relational database for structured data (users, assessments, scores). |
| | ORM | **Prisma (Node.js)** or **SQLAlchemy (Python)** | For type-safe database access. |
| | Real-time | **Socket.IO** or **WebSockets** | For real-time proctoring updates and live collaboration if needed. |
| **AI & Proctoring** | LLM Engine | **Google Gemini API** (via Google AI Studio) | Powerful, versatile, and has a generous free tier. Can be used for rubric-based scoring, content generation, and task creation. |
| | Computer Vision | **MediaPipe** (by Google) or **TensorFlow.js** | For on-device face detection (multiple faces) and pose estimation. |
| | Keystroke Dynamics | Custom **JavaScript** library | Simple to implement and runs entirely in the browser. |
| | Sandboxing | **Docker** or **E2B** | Securely run candidate code submissions for automatic testing. |
| **Localization & Accessibility** | Language Toolkit | **Bhashini APIs** (specifically for ASR, TTS, Translation) | This is the key to meeting the "Indian languages" requirement. Sign up for a free API key on the Bhashini website. |
| | PWA Features | **Workbox** (for service workers) | To enable offline capabilities and fast loading on low bandwidth. |
| **Infrastructure** | Hosting | **Vercel** (for frontend) + **Render/Railway** (for backend) | Quick to deploy and manage, with free tiers suitable for hackathons. |
| | Object Storage | **AWS S3** or **Cloudflare R2** | To store submitted files, evidence artifacts, and proctoring logs. |
| | Authentication | **Auth0** or **Clerk** | Easily add secure login for both candidates and employers. |

---

### 🎯 Nailing the "Must-Show Demo" & Bonus Points

*   **The Must-Show Demo:** Create three synthetic candidate profiles:
    1.  **Unranked College, Strong Work:** This candidate performs exceptionally well on the task and passes all integrity checks. Your platform should rank them highest.
    2.  **Well-Known College, Weak Work:** This candidate has a poor submission. The platform should rank them low, **regardless of their college pedigree**.
    3.  **Suspicious Submission:** A candidate with a very strong submission, but your proctoring flags anomalies (e.g., a sudden change in typing speed or a face detected in the background). Show how the system flags this for human review and how the employer sees the evidence. This demonstrates your "Proof Over Pedigree" and "Trust" mechanisms perfectly.

*   **Bonus Points:**
    *   **Onboarding Plan:** Propose a realistic go-to-market strategy for onboarding the first 100 candidates and 5 employers in a tier-2 city. This shows business acumen.
    *   **Bias Audit Report:** Build a small dashboard that visualizes the distribution of scores by college tier. If the scores for "Tier 3" colleges are consistently lower, it might indicate a flaw in your rubric or evaluation model, which is a powerful insight to present.
    *   **Rings Proof-of-Work (RP-4):** If available, integrate the optional "Rings" records to provide an additional layer of cryptographic verification for the submitted work.

By following this blueprint, you'll build a system that directly addresses the problem of hiring bias by replacing the weak signal of college pedigree with a strong, verified signal of actual skill. Good luck with the hackathon. To win a 24-hour national hackathon like Incursion 2027, your team cannot just build an app; you must build a **defensible, high-impact system that directly addresses the judges' core evaluation metrics: problem understanding, innovation, technical depth, feasibility, and real-world scalability**.

Since the prompt explicitly demands a solution that solves hiring bias while resisting AI-ghostwritten submissions, here is the **foolproof, full winner implementation plan** and "win-level" features designed to dominate the scoreboard.

---

### 📊 Phase 1: Judging Alignment & The Winning Edge

To secure the top score, your solution must map directly to the round-by-round criteria:

| Evaluation Criteria | How Your Solution Wins |
| :--- | :--- |
| **Problem Understanding** | Directly tackle India's graduate unemployment (13%) and the "war for talent" bias by proving the weak signal of college pedigree is replaceable by verified skill. |
| **Innovation & Originality** | Replace standard resume screening with a **Process-Driven Integrity Engine** (defeating LLM ghostwriting) and **Multilingual Accessibility** (via Bhashini). |
| **Technical Approach** | A robust architecture featuring Blind Evaluation microservices, secure sandboxed code execution, and explainable AI scoring. |
| **Feasibility & Execution** | A realistic 24-hour MVP scope (core 3 candidates, 1 role) with a clear roadmap to onboarding the first 100 graduates in tier-2 cities. |
| **Real-World Impact** | Democratizes opportunity for millions of tier-3 college graduates while giving employers a trusted, bias-free hiring pipeline. |

---

### 🏗️ Phase 2: The 24-Hour MVP Architecture & Tech Stack

You cannot build an enterprise-grade platform in 24 hours. You need a **working prototype** that hits the "Must-Show Demo" exactly.

#### 🛠️ Tech Stack (Hackathon-Optimized)
- **Frontend:** Next.js (React) + Tailwind CSS + Zustand (state management).
- **Backend:** FastAPI (Python) or Node.js (NestJS) for rapid API development.
- **Database:** PostgreSQL (Supabase or Neon for instant setup) + Redis (for real-time telemetry caching).
- **Code Sandbox:** **Judge0 API** or **Docker** (pre-built secure execution environment) to run candidate code.
- **AI / Scoring:** **Google Gemini API** (via Google AI Studio) for rubric-based code evaluation and structured feedback.
- **Language & Accessibility:** **Bhashini API** (ASR, TTS, NMT) for multilingual support and voice-based assessment navigation.
- **Telemetry/Proctoring:** **MediaPipe** (on-device face detection) + custom **JavaScript Keystroke Dynamics listener** (no heavy backend video upload).

---

### 🚀 Phase 3: The "Must-Show Demo" Scenario (The 5-Minute Pitch)

Your demo must strictly follow the prompt's scenario: **1 Role, 3 Synthetic Candidates**. You will simulate the employer dashboard live.

1.  **Candidate 1 (Unranked College, Strong Work):** Submits a flawless solution. The system flags zero anomalies. Score: 95/100. Status: **Shortlisted (Blind)**.
2.  **Candidate 2 (Well-Known College, Weak Work):** Submits a poor-quality solution. Despite the prestigious college, the skill score is 40/100. Status: **Rejected**.
3.  **Candidate 3 (Suspicious AI-Ghostwritten Submission):** The code is perfect, but your **Integrity Engine** detects anomalies:
    - A burst of 15+ characters per second (inhuman typing speed).
    - Zero backspaces or edit revisions (unnatural code trajectory).
    - The system flags this for **Human Review** with a detailed evidence timeline (paste logs, typing cadence).
4.  **The Reveal:** For Candidate 1, the employer clicks **"Reveal Identity"** to see the candidate is from a tier-3 college, proving the system successfully overlooked the pedigree and selected pure skill.

---

### 🛡️ Phase 4: "Foolproof Win-Level" Features (The Secret Sauce)

These are the high-innovation features that separate a participant from a winner.

#### Feature 1: The Process-Driven Integrity Engine (Anti-AI Cheating)
Standard proctoring fails because it relies on webcam monitoring (invasive) or final artifact similarity (ignores LLM paraphrasing). Build an **IDE that tracks *how* code is written**, not just the final result.
- **Keystroke Dynamics:** Analyze the statistical distribution of inter-arrival times (IAT). Authentic coding has bursts and pauses; ghostwritten code is often copy-pasted or typed at perfectly uniform speeds.
- **Edit Trajectory Tracking:** Log every cursor movement, backspace, and paste event. Flag solutions that are typed perfectly top-to-bottom without any refactoring.
- **Task-Specific Validation:** Instead of just running unit tests, the system executes the code in a sandboxed environment with adversarial inputs to ensure the logic actually holds up, not just a memorized snippet.

#### Feature 2: Bhashini-Powered Accessibility (Inclusive Hiring)
India's top talent often comes from tier-2/3 cities where English proficiency varies. Integrate **Bhashini APIs** to break the language barrier.
- **Multilingual UI:** Allow candidates to take the assessment in Hindi, Tamil, Telugu, etc. The Bhashini NMT (Neural Machine Translation) translates the prompt and the code comments.
- **Voice-Assisted Navigation:** Use Bhashini's ASR (Automatic Speech Recognition) and TTS (Text-to-Speech) so candidates can listen to instructions and verbally explain their thought process, making the platform mobile-friendly and low-bandwidth.

#### Feature 3: The "Bias Audit" Module (Employer Trust)
The prompt explicitly asks for a bias audit as a bonus. Build a dashboard that visualizes the **correlation between college tier and skill score**.
- If the scoring model shows a high variance favoring elite colleges despite blind evaluation, it indicates a rubric flaw.
- This proves to the employer that the system is continuously monitored for fairness, building trust in the shortlist.

#### Feature 4: Proof-of-Work Credentials (Rings RP-4)
If the optional "Rings" integration is available, use it to create a **cryptographically verifiable, tamper-proof record** of the candidate's task submission. This ensures the candidate cannot claim they did the work if they didn't, and employers can verify the integrity of the assessment process.

---

### 🎯 The 24-Hour Execution Plan (Hour-by-Hour)

- **Hours 0–4 (Setup):** Initialize Next.js/FastAPI repos. Set up Supabase and Gemini API keys. Design the database schema (Users, Roles, Assessments, Telemetry, Scores).
- **Hours 4–8 (Frontend & UI):** Build the candidate assessment page (with Bhashini toggle) and the employer dashboard. Keep it clean and minimal.
- **Hours 8–14 (The Engine):** Implement the **Blind Evaluation** logic. Build the anonymous submission ID mapping. Integrate Judge0 API for code execution.
- **Hours 14–18 (Integrity & AI):** Implement the JS keystroke tracker. Prompt Gemini to evaluate the candidate's code against a rubric and generate feedback.
- **Hours 18–22 (The Demo Prep):** Create the 3 synthetic candidate profiles. Seed the database with their data. Build the "Reveal Identity" button. Record the 3–5 minute demo video.
- **Hours 22–24 (Polish):** Write the README, document the architecture, and rehearse the pitch.

By delivering a **transparent, multilingual, AI-resilient blind hiring platform** that directly solves the "Proof Over Pedigree" challenge, you will provide the judges with exactly what they are looking for: technical innovation with massive real-world social impact. Devlope this

I need very good UI and ux

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bad2f83f-c2e0-4e62-9e65-d42620ac95c9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Implemented prototype (December 2026)

The earlier blueprint above is reference material, not a claim that every proposed integration is live.

### Architecture

React 19 / TanStack Start with TanStack Query, Tailwind CSS and shadcn controls. Lovable Cloud stores assessments, separate candidate identities, employer profiles, reveal history and hashed ATS keys. Authenticated server functions verify the employer independently of the UI. New task submissions are owner-scoped; the original demo pool is shared. AI uses streamed `openai/gpt-6-astra` structured responses and `openai/gpt-transcribe` for recordings. Voice recordings stay in the browser except during transcription.

- `/assess`: multilingual built-in JavaScript challenge, device audio, code tests, process evidence, explain-back and local draft recovery.
- `/assess/:taskId`: employer-published micro-task with JSON validation cases.
- `/employer`: blind ranking and evidence drawer, merit-based shortlist, logged identity reveal.
- `/employer/tasks`: JD generation, editable weights totaling 100, reference calibration and publication.
- `/employer/review`, `/employer/delta`, `/employer/audit`: human review, illustrative college-tier vs skill ordering and aggregate fairness/reveal reports.
- `/employer/connections`: create/revoke read-only keys; `GET /api/public/v1/results` returns the owner's latest 100 task results without personal information. Identity remains in the authenticated employer workspace. This is a generic ATS interface, not a Workday/Lever plug-in.
- `/proof/:code`: public, identity-free score record and code fingerprint comparison.

Test results contribute 60 points, the weighted rubric 40. Reviewer scores replace the AI rubric score. Below 70 overall cannot be shortlisted; unresolved flags are held, not auto-rejected. Confidence below 70, authenticity below 60, or unavailable AI evaluation requires review. These are prototype thresholds, not validated cheating detectors. College tier and language analytics are descriptive, not statistical certification.

### Offline and deployment

Local drafts work in the browser, including preview. The generated offline worker registers only on a published top-level site, never development or Lovable previews. Only built-in public assessment navigation and hashed assets are cached; protected employer pages, APIs and OAuth are excluded. Load the assessment online once before using it offline. AI, transcription and final submission require connectivity. PWA caching/installation still requires published-device validation.

### Demo script (3–5 minutes)

1. Sign in as an employer, save name/company, open Candidates. Compare SP-7K2M4Q (strong), SP-3XW9RD (weak), SP-9BT5HV (flagged) and SP-1VC6SB (average). All seeded records are clearly synthetic.
2. Open Pedigree delta: compare the same anonymous codes under college-tier order and merit order. This is illustrative; no GPA is fabricated.
3. Open an evidence drawer: rubric, typing trace, paste timeline and explanation. Show that a flagged high score cannot be shortlisted. Clear or confirm only after examining evidence.
4. Shortlist eligible work, reveal identity, then open Bias audit to show the permanent employer reveal log.
5. In Assessment studio paste a JavaScript-oriented JD, generate/edit a task, adjust weights to 100, compare the reference answer's score and publish. Copy its candidate link.
6. As a candidate, complete tests and explain-back, submit and open proof. Paste the original code in the verifier to check its fingerprint.

### Integration boundaries

Bhashini live translation/ASR and Judge0/Docker execution require the owner's credentials and are not connected. Candidate code execution is a disposable browser worker with blocked ordinary network APIs, not a hardened server sandbox; client-reported tests are not trusted production validation. Names/colleges are separated and access-controlled, not cryptographically encrypted. Gender is not collected. Rings/RP-4 and voice-only non-tech assessments are future roadmap items. Do not present these as completed integrations.
