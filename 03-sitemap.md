# 03 — Product Sitemap

Evaluation of the 19 proposed modules: **merge** Discover Opportunities + Events; **merge** Programs + Initiatives + Live Projects under Programs; **defer** Youth Community discovery (P2); **merge** Achievement Portfolio into the Member area; **fold** Mind Nutrients into Programs until defined.

## Public
```
/                              Home (3D hero, role selector, highlights)
/about                         About InteractUp (mission, verified facts, legal status [OPEN], team link)
/programs                      Programs & initiatives directory
  /programs/[slug]             Program detail
  /programs/live-projects      Live projects (audits, research, activation)
  /programs/mind-nutrients     [P2, content TBD]
/events                        Events & competitions (filters: type, date, mode)
  /events/[slug]               Event detail + register
/opportunities                 Curated external opportunities feed (P1)
/immersion                     University Immersion Program (+ estimator, enquiry)
/colleges                      Chapter finder + benefits
  /colleges/apply              Chapter application
/partners                      Corporate partnerships (+ enquiry)
/speaker-studio                30-second practice (works logged-out; saving needs login)
/startups                      Startup Launchpad [P2]
/committee                     National committee (orbital view + list)
/updates                       Announcements
/contact                       Contact, FAQ, support form
/verify/[certId]               Certificate verification [P2]
/privacy  /terms               Legal pages
/login  /signup  /reset        Auth
```
## Authenticated (member)
```
/me                            Dashboard (tasks, registrations, streak, recommendations)
/me/registrations              Event registration status
/me/portfolio                  Achievement portfolio (private/public toggle)
/me/settings                   Profile, privacy, data export/delete
/me/practice                   Speaker Studio history
```
## Administrative (separate route group, server-guarded, MFA recommended)
```
/admin                         Overview
/admin/events                  CRUD events, registrations export
/admin/programs                CRUD programs
/admin/content                 Stats, announcements, FAQ
/admin/applications            College + startup applications, status changes
/admin/enquiries               Company + immersion enquiries
/admin/users                   Roles
/admin/certificates            Issue/revoke [P2]
/admin/audit-log               Read-only
```
Purpose of each page: see 08. Fix from audit: every nav item resolves to a real route; no mismatched anchors; `/booth` no longer duplicates home.
