# 02 — Product Requirements Document

## A. Overview
- **Name:** INTERACTUP NEXUS
- **Scope (hackathon release):** public site, auth, member dashboard (lite), admin (events/enquiries), Speaker Studio, 3D hero. P2/P3 items are designed but not built.
- **Success criteria:** (1) live deployed URL; (2) 5 end-to-end flows work with real persistence; (3) Lighthouse mobile ≥ 80 performance, ≥ 95 accessibility, ≥ 95 SEO on key pages; (4) site usable with WebGL disabled; (5) zero unverified claims on the site.

## B. Assumptions (all [ASSUMPTION], to confirm)
1. Hackathon build window is days, not weeks **[OPEN]**; P0 only is guaranteed.
2. Organizers will supply logo, brand approval, and confirm statistics.
3. Content in the current site (programs, FAQ, immersion) may be reused.
4. No payment processing in scope (immersion is enquiry-only).
5. Primary audience is India; English UI.

## D. Functional requirements (summary table; full detail in 06)
Each feature below follows the 16-field template in doc 06.
| ID | Feature | Priority |
|---|---|---|
| F01 | 3D Hero + scroll story | P0 |
| F02 | Navigation (conventional + orbital) | P0 |
| F03 | Programs & Initiatives directory | P0 |
| F04 | Events list/detail + registration | P0 |
| F05 | Auth (email + Google) & profile | P0 |
| F06 | Member dashboard | P1 |
| F07 | College chapter application | P0 |
| F08 | Corporate partnership enquiry | P0 |
| F09 | University Immersion + enquiry | P0 |
| F10 | Speaker Studio | P1 |
| F11 | Opportunity feed + circle quiz | P1 |
| F12 | Admin: events, enquiries, applications | P0 |
| F13 | Achievement portfolio | P2 |
| F14 | Verified certificates | P2 (needs process confirmation) |
| F15 | Startup Launchpad | P2 |
| F16 | Community discovery | P2 |
| F17 | Committee page | P1 |
| F18 | Notifications (email) | P1 |
| F19 | Mind Nutrients | P2 |
| F20 | Live Projects pages | P1 |
| F21 | Mentor matching, chat, leaderboards | P3 |

## E. Non-functional requirements
| Area | Requirement | Measure |
|---|---|---|
| Performance | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on mid-range Android over 4G | Lighthouse CI + CrUX/RUM |
| Security | OWASP ASVS L1 baseline; server-enforced RBAC; no secrets in client | Checklist doc 12 |
| Accessibility | WCAG 2.2 AA; full keyboard use; reduced-motion; every 3D scene has a text equivalent | axe + manual screen reader |
| Responsiveness | 360, 390, 768, 1280, 1440 px (the same widths the audit could not test) | Visual regression |
| Scalability | Managed Postgres + CDN; assume ≤ 10k MAU initially **[ASSUMPTION]** | Load test 50 rps |
| Reliability | Forms never lose submissions (persist first, email after); status page not required | Error monitoring |
| Maintainability | TypeScript strict, typed DB client, CMS-like admin for content | CI lint/type/test |
| SEO | Per-route title/description/canonical/OG; sitemap.xml, robots.txt; www/non-www canonical consistent; Organization JSON-LD | Search Console |
| Browser | Last 2 versions of Chrome, Edge, Firefox, Safari (iOS 16+) | BrowserStack/manual |
| Mobile | Touch-first, 44 px targets, lighter 3D | Device test |

## Cross-cutting rules
- No control without a verified outcome. Unbuilt features are hidden, not shown as "coming soon" buttons.
- Statistics render from admin-editable data with an "as of" date.
- Personal data minimised: name, email, college/organisation, role. No phone unless required for a specific flow.
