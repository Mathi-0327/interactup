# 06 — Feature Specification
Template fields: Purpose · User · Story · Inputs · Outputs · Logic · Interaction · Validation · Errors · Success · Backend · DB · Security · Acceptance.
P0 features are specified in full; P1+ are condensed. Status of all: **proposed** (nothing here is verified as existing, except where noted).

## F04 Events & Registration (P0)
- **Purpose:** Replace WhatsApp-only conversion with trackable registration. **User:** student/professional.
- **Story:** As a student I can see upcoming events and register in under 2 minutes.
- **Inputs:** filters (type, date, mode); registration = event_id, optional answers. Identity from session.
- **Outputs:** list, detail page, registration record, confirmation email.
- **Logic:** only `published` events visible; registration open if now < registration_deadline and (capacity null or count < capacity); duplicate registration blocked by unique(event_id, user_id); waitlist status when full (P1).
- **Interaction:** card → detail → Register button (login redirect with return URL) → inline success.
- **Validation:** Zod schema server-side; answers ≤ 500 chars; sanitized.
- **Errors:** closed, full, already registered, network failure (retry, no data loss), unauthorised.
- **Success:** toast + status "Registered", visible in `/me/registrations`.
- **Backend:** server action `registerForEvent`; **DB:** `events`, `event_registrations`; **Security:** RLS user sees own rows; rate-limit 10/min/user.
- **Acceptance:** (1) registering twice yields one row; (2) closed event shows no active button; (3) admin sees registration within 5 s; (4) works with keyboard only.

## F07 College chapter application (P0)
- **Inputs:** college name, city, state, applicant name, role, official email, student-team size (optional), motivation (≤1000), consent checkbox.
- **Logic:** creates `chapter_applications` status `submitted`; duplicates by (college, email) flagged not blocked. **Validation:** email format; disposable-domain check optional; captcha.
- **Errors/Success:** field-level messages; confirmation with reference ID; email to applicant and admin.
- **Security:** public insert only via server action; no public select. **Acceptance:** application appears in `/admin/applications`; status change sends email.

## F08 Partnership enquiry (P0) / F09 Immersion enquiry (P0)
- Same pattern as F07. Fields: company, contact name, work email, type (sponsorship, talent, campus activation, collaboration, immersion), message ≤1500, budget range (optional).
- **Immersion estimator:** inputs students (1–500), days (2/4/7). Output = students × days × rate where rate is an admin-editable config. The audit shows ₹3,000/student/day (2 days = ₹6,000/student, ₹1,20,000 for 20 students); **confirm before publishing [OPEN]**. Estimator is informational; wording: "Indicative estimate, not a quote." Fix: replaces WhatsApp prefill with stored enquiry (WhatsApp link remains optional).
- **Acceptance:** estimator math covered by unit tests; enquiry persisted before email.

## F05 Authentication (P0)
Email+password and Google OAuth via Supabase Auth; email verification; reset flow; session cookies httpOnly; roles in `user_roles` (never from client). Errors: invalid credentials generic message; lockout via provider rate limits. Acceptance: protected routes redirect; admin routes return 403 to members.

## F12 Admin (P0)
Events CRUD (draft/publish/archive), registrations table + CSV export, enquiries/applications queues with status, stats editor (value, as-of date, source note), audit log write on every mutation. Acceptance: non-admin cannot call any admin action (tested via API).

## F01/F02 3D hero and navigation (P0) — see 09
Nav: 6 primary items (Programs, Events, Colleges, Partners, Speaker Studio, About) + Login/CTA; mega-menu for the rest. Orbital menu is an enhancement on `/` and `/committee`; conventional nav always present.

## F10 Speaker Studio (P1; basic timer version P0-optional)
- **Flow:** topic generator → 3-2-1 → 30 s record (MediaRecorder) → live captions (Web Speech API where supported; Chrome/Edge/Safari partial; Firefox not) → scorecard.
- **Scorecard honesty rule:** metrics computed locally from transcript only: words/minute, filler-word count (list), duration, pause ratio (from audio level). No "AI confidence score" claims. Optional LLM feedback via server route [P2], with consent.
- **Privacy:** audio stays in the browser by default; upload only if user opts in (P2). **Fallback:** no mic/speech API → typed-practice mode and timer only.
- **Acceptance:** denies-permission state handled; unsupported-browser message; session saved to `practice_sessions` if logged in (metrics only).

## F11 Opportunity feed + circle quiz (P1)
Three-question quiz (audit shows one exists; its questions are unverified **[OPEN]**) maps to interest tags; feed = published `opportunities` filtered by tags and deadline > now, sorted by deadline. Content sourced by admins, with source URL. No scraping in v1.

## F06 Member dashboard (P1)
Cards: upcoming registrations, tasks (admin-assigned, P2), streak (days with a logged activity), recommendations. Empty states explain next step. Streak rule defined as: consecutive days with ≥1 logged action (practice session or event attendance). **[OPEN]** confirm against existing streak system.

## P2/P3 summary
| ID | Feature | Dependency/notes |
|---|---|---|
| F13 Portfolio | public profile `/u/[handle]`, opt-in; items from attendance, certificates, manual entries (admin-verified badge) |
| F14 Certificates | `/verify/[id]`: shows name, program, date, status. **Do not build until InteractUp confirms issuance process.** |
| F15 Startups | submission + review + public listing |
| F16 Community discovery | chapter/circle directory with join request |
| F17 Committee | roster is "Under Curation": build only with real data **[OPEN]** |
| F21 | Mentor matching, chat, leaderboards, demerit-style gamification: excluded |

## Priority rationale
P0 = items judges can click through end-to-end with real persistence. Complexity: S/M/L in doc 14.
