# JobRadar gap plan

Compared on 26 Dec 2026 against the now-public repository
`https://github.com/KmSasikumar/jobradar` (main branch, ~120 files, 3.5 MB).

## 1. What this site already has (React tracker here)

- Overview stats (total, interviews, offers, response rate) in the hero
- The tower: one window per application, moving floors by status
- Status pipeline: Saved, Applied, Screening, Interview, Offer, Rejected
- Applications table: company, role, location, applied date, status, match score
- Search by company, role or city; filter by status
- Follow-ups Due panel (overdue and upcoming)
- Quality Picks with match % and why, skills toggles
- Add, edit, remove an application; change status; one-step undo
- Saved in this browser (localStorage), no login

## 2. What JobRadar has that this site does not

| # | JobRadar feature | Where it lives there | What it needs here |
| :-- | :--- | :--- | :--- |
| 1 | **Referrals** (name, company, role, stage: Invited, Accepted, Referred, HR Contacted, Closed; last contact, link, notes; nudge when 3+ days quiet) | `routes/referrals.routes.ts`, referrals tab in `App.tsx` | A referrals list in storage, a "Referrals" section, add/edit form, stage change, nudge count |
| 3 | **Assessments and deadlines** as their own resource (title, company, deadline date and time, type: Assessment, Take-home, Interview, Follow-up, link, Done/Reopen), both standalone and attached to an application | `routes/assessments.routes.ts`, `AssessmentModal.tsx` | A deadlines list, a "Deadlines" section sorted by due time, overdue badges, Done/Reopen |
| 8 | **Work type** on an application (On-site, Hybrid, Remote, blank = unknown) | `JobApplication.workType` | Add field to the form, table column, and an extra filter |
| 9 | **Date applied range** filter (`dateFrom` / `dateTo`) | list query params | Two date inputs beside the status filters |
| 10 | **Sorting** (newest, oldest, company A–Z) | `?sort=` | A sort control on the applications table |
| 11 | **Salary, job link, application link, notes, prep notes** (with prep snippet templates for React, Django, Node, DSA, questions to ask) | `ApplicationModal.tsx`, `PREP_SNIPPETS` | Extra fields in the add/edit form; link opens the listing |
| 12 | **Next step on an application** (type, date-time, link, Done with completed-step history) | `nextStep*`, `completedSteps` | Next-step fields in the form; Mark Done appends to a history |
| 13 | **Priority** (high, normal, minor) | `priority` | A priority choice in the form, shown as a badge on the row |
| 14 | **Bulk Import and Export as JSON** with duplicate detection (company + role + date, case-insensitive) and an added-vs-skipped report; paste text or pick a file | `ImportExportModal.tsx`, `POST /api/import`, `GET /api/export` | Import JSON and Export JSON buttons next to Add; same duplicate rule |
| 15 | **This Week summary** (applications added this week vs last week, assessments completed, interviews attended, response-rate change) | `/api/stats/summary` | Computed in the browser from the same stored lists |
| 16 | **Follow-up Radar** count (Applied 7+ days ago) and **referral nudge** count (3+ days) | `/api/stats/summary` | Shown in the hero stats or the nav badges |
| 17 | **Company directory and discovery**: ~2,400 real companies across 22 Indian cities (`server/data/companies/*.json`), careers page and ATS board lookup to list live openings | `companyDirectory.ts`, `companyScan.ts`, `NearbyCompaniesTab.tsx` | Static directory bundled with the site, city filter, search, links to each careers page; live opening counts need an outside service call from the browser (CORS and rate limits apply) |
| 18 | **Walk-in drives**: daily listings with company, role, venue, city, date, time, eligibility, what to bring, source link, status (Upcoming, Attended, Skipped, Missed), kept 7 days | `walkins.ts`, `walkinScan.ts`, `WalkinsTab.tsx` | Needs live sources; the repo's feeds are scanned server-side and cannot run in a browser-only site. A manual walk-in list (add your own) can be built; live scanning cannot |
| 19 | **Scanner jobs** (background scan progress, feeds ok/failed, results kept between runs) | `/api/walkins/scan`, `/api/companies/scan` | Server-side only. Same limit as above |
| 20 | **Accounts and multi-user** (sign up with name, email, password; bcrypt hashes; 30-day JWT sessions; each account sees only its own data) | `auth.routes.ts`, `AuthView.tsx`, `userStore.ts` | Needs a real server and database. NOVA's site hosting is static, so this needs Neon (Postgres) plus serverless functions, or another backend |
| 21 | **Server-side persistent database** (`server/data/db.json`, 18 REST endpoints, localStorage only as a cache) | `server/src/*` | Same as above: a backend, not a static build |
| 22 | **Postgres migration support** | `POSTGRES_MIGRATION.md` | Only relevant once a database exists |
| 23 | **Dark and light theme toggle** | `theme` state in `App.tsx` | Two palettes in CSS and a toggle in the header |
| 24 | **Keyboard tab switching** (arrow keys between sections, hash in the URL) | `App.tsx` lines ~2550–2585 | Small addition once there are sections |
| 25 | **Android APK wrapper** (Capacitor) and **Expo React Native app** | `apk/`, `expo/` | Separate builds and stores; cannot be produced from a static site |
| 26 | **CI, Catalyst pipelines, API test scripts** | `.github/`, `catalyst-pipelines.yml`, `server/scripts/test-*.js` | Only needed with the backend |

## 3. Proposed phases

### Phase 1 — data model and import/export (this site, browser only)
1. Extend the application record: workType, platform/source, salary, link, notes, prepNotes, priority, next step (type, datetime, link, done, completed history)
2. Add `referrals` and `assessments` lists to storage with their own load/save
3. Import JSON (paste or file) with duplicate detection and a report; Export JSON download
4. Keep existing saved applications working (new fields optional, defaults on load)

### Phase 2 — sections and controls
5. Applications: extra columns (work type, priority badge, next step), filters (work type, date range), sort (newest, oldest, company), platform filter
6. New "Referrals" section: list with stage select, nudge badges, add/edit form, remove
7. New "Deadlines" section: sorted by due time, overdue/today badges, Done/Reopen, add form, link
8. This Week summary card and Follow-up Radar count in the overview
9. Add-prep-notes with snippet buttons in the application form

### Phase 3 — directory (static data, no server)
10. Bundle the city company directory (from `server/data/companies/*.json`) as a JSON asset in the site, about 1 MB before gzip
11. "Companies" section: city picker, search, company cards with website and careers links, "Add to tracker" shortcut
12. Decide on live opening checks: optional, browser-fetched ATS boards would hit CORS and rate limits; a small proxy function with serverless hosting is the reliable route

### Phase 4 — needs a server or database (decide before building)
13. Accounts: sign up / sign in / sessions with a real backend (Neon Postgres + serverless functions) or keep the site single-user in the browser
14. Server-side storage so the list follows the person across devices
15. Live walk-in scanning and company opening scans (cron + external feed fetch); manual walk-in list can be Phase 2 if wanted
16. Mobile apps (Capacitor APK, Expo) as separate deliverables

## 4. Deliberately out of scope unless asked
- The fictional sample banner / zero-sample rule: this site keeps its own sample toggle
- Copy, colours and layout: all new pieces follow the current dark look
