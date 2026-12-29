# Plan: bring this tracker to JobRadar parity

Researched 26 Dec 2026 against https://github.com/KmSasikumar/jobradar (public now).
Read locally: client/src/App.tsx 5,315 lines, server/src 4,696 lines, 18 REST endpoints,
22 city files = 2,442 companies (803 KB raw, 126 KB trimmed).
Nothing here is built yet. Code in the project was NOT changed.

## 0. Re-check after the repo went public (26 Dec 2026)

The repo now reads as a full copy in `.jobradar-ref/` (109 files, 2.0 MB), so every
number below was counted from the files, not from the README.

Confirmed as written above:
- `client/src/App.tsx` 5,315 lines; 5 tabs: Applications, Referrals, Walk-ins,
  Companies (nearby), API & Schema. React 18 + TS + Vite + Tailwind.
- 18 distinct REST paths under `/api` (plus `/api/health`), in 8 route files.
- 22 city files, 2,442 companies, same city split (Mumbai 541, Thiruvananthapuram 471,
  Bengaluru 384, Kochi 348, Chennai 194, Hyderabad 164, Pune 138, Delhi-NCR 95).
  Trimmed to `[name, website, careersUrl, ats]` it is 125,648 bytes — the copy already
  in `src/data/companies.json` has exactly 22 cities and 2,442 companies.
- Auth is bcrypt (cost 10) + JWT with `expiresIn: '30d'`.
- Follow-up Radar = status Applied, 7+ days since `dateApplied`; referral nudge =
  stage not Closed / HR Contacted and 3+ days since `dateLastContact`.
- Dedup keys are lowercased, spaces collapsed: `company||role||date` and `name||company||role`.
- Walk-in statuses: Upcoming, Attended, Skipped, Missed. Theme key `jobradar_theme`.

Corrected after counting:
- `server/src` is 4,696 lines (1,227 of them in the route files), not 4,573.
- The raw company JSON is 803 KB, not 848 KB.
- `stats.routes.ts` is mounted at `/api`, so its paths are `/api/stats/summary`,
  `/api/export` and `/api/import`. There are 29 route handlers over 18 distinct paths.

### Where this site stands against the plan

The shared logic and the new sections were written but never connected to the page:

| Piece | File | Wired into the page? |
| :-- | :-- | :-- |
| Data model, dedup keys, filters, summary, import/export logic | `src/lib/jobradar.js` (18 exports) | imported by tests and by two components only |
| Import / Export dialog | `src/components/ImportExport.jsx` | no — not imported in `App.jsx` |
| Deadlines section | `src/components/Deadlines.jsx` | no |
| Companies directory | `src/components/Companies.jsx` + `src/data/companies.json` | no |
| This Week strip | `src/components/ThisWeek.jsx` | no |
| Extra form fields (work type, platform, priority, next step) | `src/components/ApplicationForm.jsx` | not present — the form has only the original fields |
| Referrals list, storage keys for referrals and assessments | — | not built |
| Filters (work type, platform, date range, sort) in the table | `src/components/Applications.jsx` | not present |
| Dark/light theme, arrow-key tabs | — | not built |

`App.jsx` still renders only Hero, FollowUps, Applications and Picks; three lists
(applications, referrals, assessments) do not exist in storage yet, so the sections
above have nothing to read.

Build health on re-check: `npm install` failed on a `lucide-react@0.383.0` peer
conflict with React 19. `lucide-react` is not imported anywhere in this site, so it
was removed from `package.json`; install, the 13 tests and `vite build` now pass.

## 1. What JobRadar has that this site does not

| Layer | JobRadar | This site |
| :-- | :-- | :-- |
| Frontend | React + TS + Vite + Tailwind, 5 tabs | React + Vite, one page |
| Backend | Express, 18 endpoints, JSON DB | none |
| Auth | sign-up/in, bcrypt, 30-day JWT | none (one user, in browser) |
| Data | applications, referrals, assessments | applications only |
| Extras | 2,442-company directory, walk-in scanner, nearby scan, APK, Expo | none |

## 2. Data model gaps (the core)

Missing fields on an application:
workType (On-site / Hybrid / Remote, blank = unknown), platform/source (Naukri, Indeed,
LinkedIn, Referral, Company site, Instahyre, Wellfound, Internshala, Hirist, foundit, Other),
priority (high / normal / minor), salary, link, applicationLink, notes, prepNotes,
nextStepType, nextStepDatetime, nextStepLink, nextStepDone, nextStepCompletedAt,
completedSteps[] ({type, completedAt}), createdAt.

Two new resources JobRadar keeps as first-class lists:
- ReferralContact: name, company, role, stage (Invited, Accepted, Referred, HR Contacted,
  Closed), dateLastContact, contactLink, notes, createdAt.
- AssessmentItem: title, company, role, deadline (local datetime), type (Assessment, Take-home,
  Interview, Follow-up), link, done, completedAt, applicationId (optional), notes, createdAt.

Steps:
1. src/lib/jobradar.js: field constants, padApplication() so old saved rows keep working,
   normalizeReferral(), normalizeAssessment(), the three duplicate keys exactly as
   server/src/db.ts builds them (lowercased, spaces collapsed), PREP_SNIPPETS text
   (react, django, node, dsa, questions).
2. storage.js: add REFERRALS_KEY, ASSESSMENTS_KEY; loadApps() maps rows through
   padApplication(). useApplications holds all three lists with one undo and one storage listener.

## 3. Application form and table

3. ApplicationForm: work type, platform, priority, salary, job link, application link, notes,
   prep notes with five snippet buttons, next step (type, datetime, link, done).
4. Applications: columns work type, next step + deadline badge, priority chip, Listing/Apply
   links; filters work type / platform / date from-to; sort newest / oldest / company A-Z.
   Filter+sort goes in a pure function (queryApps) so it can be tested like a route.
5. fromForm(): save the new optional keys; a ticked next step pushes
   {type, completedAt} onto completedSteps.

## 4. New sections

6. Referrals: cards with stage select, last contact + "N days quiet", Nudge chip when
   stage is not Closed/HR Contacted and last contact was 3+ days ago, notes, add/edit/remove.
7. Deadlines: sorted by due time, overdue and today badges (same wording as JobRadar's
   evaluateDeadline: "OVERDUE 2d", "TODAY 6:00 PM · in 3h 20m", "in 2d 4h"), Done/Reopen,
   link, optional attach-to-application.
8. This Week strip from stats/summary: added this week vs last (7-13 day window),
   assessments done (7 days), interviews attended (7 days), response rate, Follow-up Radar
   (status Applied and 7+ days old), referral nudges (3+ days quiet). All browser-computable.

## 5. Import / Export

9. One dialog in the header: paste JSON or pick file, accepts
   {applications, referrals, assessments} or a bare array; three duplicate keys; added-vs-skipped
   report; Export JSON download. This is the only way data can leave a browser-only site.

## 6. Company directory (static, works in the browser)

10. Bundle server/data/companies/*.json trimmed to [name, website, careersUrl, ats]
    (126 KB, 2,442 companies, 22 cities: Mumbai 541, Thiruvananthapuram 471, Bengaluru 384,
    Kochi 348, Chennai 194, Hyderabad 164, Pune 138, Delhi-NCR 95 ...). Section with city
    picker, name search, website/careers links, "Track" adds at Saved.
    NOT possible here: live ATS opening scans and walk-in scans (server-side fetches, CORS).

## 7. Needs a server (decide separately)

11. Accounts + sync across devices: sign-up, hashed passwords, sessions, server DB. NOVA
    hosting is static, so this needs Neon Postgres + serverless functions or another host.
12. Live walk-in/opening scanning (cron + external feeds), Capacitor APK, Expo app: separate
    builds, cannot come from a static site.

## 8. Cheap extras

- Dark/light theme toggle (JobRadar keeps jobradar_theme in localStorage).
- Arrow-key section switching with the section in the URL hash.
- Keep this site's own sample toggle (JobRadar ships empty).

## 9. Suggested order

1-2 model + storage (no visible change), 4 filters, 9 import/export, 6-7 new sections,
10 directory, 8 This Week, 3 extra form fields, then decide 11 accounts.

## 10. Out of scope unless asked

Existing copy, colours, layout, tower, follow-ups, quality picks.
