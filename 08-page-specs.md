# 08 — Page-by-Page Design Specification
Common to all pages: skip link; one `h1`; breadcrumb on depth ≥2; skeleton loading; empty and error states per doc 07; focus order = visual order; `prefers-reduced-motion` honored; per-page title/description/canonical/OG.

### / Home
Purpose: orient in 5 seconds, route by role. Audience: all. Hierarchy: promise → role selector → proof → programs → events → CTA.
Sections: (1) Dark hero, 3D Nexus + headline + role chips (Student / College / Company) + primary CTA "Explore events"; (2) light "What you can do": 4 cards (Practice, Participate, Partner, Prove); (3) dark scroll story (3D evolves, see 09); (4) light upcoming events (3); (5) verified stats w/ "as of"; (6) College + Company split CTA; (7) FAQ teaser; (8) footer with contact, legal.
Typography: display serif 64–88, body Inter. Interactions: pointer parallax on 3D, scroll scenes, magnetic CTA. Empty state: no events → "New events soon" + subscribe-by-email (only if built). Mobile: poster hero, role chips become segmented control.

### /about
Mission, what InteractUp does (only audit-supported claims), legal status [OPEN], team link, contact. No 3D. Light.

### /programs, /programs/[slug], /programs/live-projects
Directory: filter chips by audience; 13 initiatives from audit as data (names **[OPEN]** since audit lists count not names). Detail: overview, who it's for, outcomes, how to join (real CTA), related events. Mini 3D icon per program (lazy, see 09). Live Projects: describe audits/research/activation as past work only with organizer-confirmed examples [OPEN].

### /events, /events/[slug]
List: filter bar (type, date, mode), result count, cards, pagination. Detail: hero, date/time/venue, description, eligibility, deadline, capacity indicator, Register (sticky on mobile), share. States: past event shows recap; full → waitlist [P1]; loading skeleton; empty "No events match" + clear filters.

### /opportunities (P1)
Feed with tag filters, deadline sort, "Save". Source attribution on each item. Empty: prompt to take quiz.

### /immersion
Dark top w/ New Delhi program summary (from existing page; copy [OPEN] confirm), light details, estimator (students slider, days 2/4/7, indicative price), enquiry form, FAQ. Adds meta/OG/canonical (missing today per audit).

### /colleges and /colleges/apply
Benefits (7 from audit's carousel as a grid, content [OPEN]), chapter map/list (only confirmed chapters; if list unavailable, omit map), apply form (multi-step ≤3 steps, progress indicator, autosave to localStorage not required).

### /partners
Why partner, formats (sponsorship, talent, campus activation, collaboration, live projects), enquiry form. No logos unless confirmed.

### /speaker-studio
Dark immersive full-screen: topic card → countdown → recording UI with ring waveform (3D optional, canvas fallback) → scorecard (light panel). Permissions states; unsupported-browser state; history for logged-in users.

### /committee (P1)
Orbital 3D roster desktop; accessible list is the primary DOM, orbit is enhancement. Roster says "Under Curation" today: show only supplied entries.

### /updates, /contact
Updates: dated list (CMS). Contact: form (stored), email **[OPEN: none found in audit]**, WhatsApp +91 83838 48516 (from audit), LinkedIn, Instagram, FAQ accordion (fix the `/booth` link).

### /login /signup /reset
Centered card, social login, errors generic, return-to param.

### /me (+ subpages)
Left nav (desktop)/tab bar (mobile). Cards: next event, registrations, streak, recommended. Portfolio: items list, visibility toggle. Settings: data export, delete account. Empty states per widget.

### /admin/*
Dense table UI, no 3D, light only. Filters, status dropdowns, CSV export, confirm dialogs for destructive actions, audit log entries. Keyboard accessible tables.

### Startups, Mind Nutrients, Verify (P2)
Specified when approved; routes reserved, hidden from nav until built.
