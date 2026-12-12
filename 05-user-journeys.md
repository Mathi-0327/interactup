# 05 — User Journeys (Mermaid)
Auth boundary: browsing is public; registering, saving, portfolio and dashboard require login; admin requires role `admin` or `editor` checked server-side.

## First-time visitor
```mermaid
flowchart TD
A[Land on Home] --> B{Choose role: Student / College / Company}
B -->|Student| C[Events + Opportunities]
B -->|College| D[/colleges]
B -->|Company| E[/partners]
C --> F[Event detail] --> G{Logged in?}
G -->|No| H[Sign up/login, return to event] --> I[Register]
G -->|Yes| I
I --> J[Confirmation + email + dashboard entry]
```
## Student discovers an opportunity
```mermaid
flowchart LR
Q[Circle quiz or filters] --> R[Ranked opportunities] --> S[Detail] --> T[Save / external apply link] --> U[Appears in dashboard]
```
## College applies for chapter
```mermaid
sequenceDiagram
participant C as College rep
participant W as Web app
participant API as Server action
participant DB as Postgres
participant A as Admin
C->>W: Fill form (public)
W->>API: Submit + captcha token
API->>API: Validate, rate-limit
API->>DB: Insert chapter_application (status=submitted)
API-->>C: Confirmation + email
A->>DB: Review, set status
DB-->>C: Status email
```
## Company partnership enquiry
Public form → validation + captcha → `partnership_enquiries` row → admin email → admin status updates (new/contacted/closed).
## Entrepreneur submits startup (P2)
Login required → form → `startup_submissions` → admin review → approve (public listing) / request changes.
## Member dashboard
Login → `/me` loads registrations, tasks, streak, recommendations (RLS: own rows only).
## Administrator publishes event
```mermaid
flowchart TD
L[Admin login + role check] --> N[New event form] --> V{Valid?}
V -->|No| N
V -->|Yes| D[Save draft] --> P[Publish] --> X[Appears on /events, sitemap, audit log entry]
```
