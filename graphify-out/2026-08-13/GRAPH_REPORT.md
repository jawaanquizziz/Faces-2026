# Graph Report - .  (2026-08-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 387 nodes · 835 edges · 19 communities (13 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Icons.tsx
- db.ts
- EventItem
- adminTypes.ts
- EventsTab.tsx
- compilerOptions
- devDependencies
- auth/page.tsx
- dependencies
- vercel.json
- FootballKicker.tsx
- LiveMobilePreview.tsx
- client.ts
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `EventItem` - 39 edges
2. `UserSession` - 34 edges
3. `getUsersFromDb()` - 23 edges
4. `compilerOptions` - 16 edges
5. `readDb()` - 14 edges
6. `getEventsFromDb()` - 14 edges
7. `saveUserToDb()` - 14 edges
8. `getTeamsFromDb()` - 13 edges
9. `invalidateCache()` - 10 edges
10. `writeDb()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `AdminSlotModalProps` --references--> `EventItem`  [EXTRACTED]
  app/components/AdminSlotModal.tsx → app/lib/mockDb.ts
- `EventCardProps` --references--> `EventItem`  [EXTRACTED]
  app/oauthcouncil/components/events/EventCard.tsx → app/lib/mockDb.ts
- `EventTableProps` --references--> `EventItem`  [EXTRACTED]
  app/oauthcouncil/components/events/EventTable.tsx → app/lib/mockDb.ts
- `GET()` --calls--> `getAnnouncementsFromDb()`  [EXTRACTED]
  app/api/admin/announcements/route.ts → app/lib/db.ts
- `POST()` --calls--> `saveAnnouncementToDb()`  [EXTRACTED]
  app/api/admin/announcements/route.ts → app/lib/db.ts

## Import Cycles
- None detected.

## Communities (19 total, 6 thin omitted)

### Community 0 - "Icons.tsx"
Cohesion: 0.06
Nodes (54): AdminSlotModal(), AdminSlotModalProps, ArrowRightIcon(), BuildingLibraryIcon(), CalendarIcon(), CheckCircleIcon(), ClockIcon(), CopyIcon() (+46 more)

### Community 1 - "db.ts"
Cohesion: 0.09
Nodes (51): DELETE(), GET(), POST(), DELETE(), GET(), POST(), PUT(), POST() (+43 more)

### Community 2 - "EventItem"
Cohesion: 0.06
Nodes (49): AdminEventModal(), AdminEventModalProps, AdminTeamRosterModal(), AdminTeamRosterModalProps, RegisterModalProps, EventItem, Teammate, UserSession (+41 more)

### Community 3 - "adminTypes.ts"
Cohesion: 0.15
Nodes (22): ClubGrid(), ClubGridProps, ClubIcon(), ClubIconProps, ICONS, FinancialSummaryTable(), FinancialSummaryTableProps, KpiCard() (+14 more)

### Community 4 - "EventsTab.tsx"
Cohesion: 0.11
Nodes (24): EventActions(), EventCard(), EventCardProps, getEventPoster(), EventFiltersBar(), EventFiltersProps, EventTable(), EventTableProps (+16 more)

### Community 5 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 6 - "devDependencies"
Cohesion: 0.08
Nodes (25): eslint, eslint-config-next, devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node (+17 more)

### Community 7 - "auth/page.tsx"
Cohesion: 0.15
Nodes (13): AuthPage(), InvictusAnimatedTitle(), NetworkLossModal(), SoccerBallIcon(), SoccerLoader(), SoccerLoaderProps, geistMono, geistSans (+5 more)

### Community 8 - "dependencies"
Cohesion: 0.11
Nodes (19): lucide-react, next, nodemailer, dependencies, lucide-react, next, nodemailer, react (+11 more)

### Community 9 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, cleanUrls, framework, headers, $schema

## Knowledge Gaps
- **93 isolated node(s):** `FootballKickerProps`, `IconProps`, `LiveMobilePreviewProps`, `SoccerLoaderProps`, `geistSans` (+88 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EventItem` connect `EventItem` to `Icons.tsx`, `db.ts`, `adminTypes.ts`, `EventsTab.tsx`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Why does `UserSession` connect `EventItem` to `Icons.tsx`, `db.ts`, `adminTypes.ts`, `EventsTab.tsx`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **What connects `FootballKickerProps`, `IconProps`, `LiveMobilePreviewProps` to the rest of the system?**
  _93 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05627545353572751 - nodes in this community are weakly interconnected._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08857808857808858 - nodes in this community are weakly interconnected._
- **Should `EventItem` be split into smaller, more focused modules?**
  _Cohesion score 0.062004662004662 - nodes in this community are weakly interconnected._
- **Should `EventsTab.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._