# Graph Report - .  (2026-08-13)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 451 nodes · 945 edges · 32 communities (25 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `222d197b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- db.ts
- dependencies
- Icons.tsx
- compilerOptions
- oauthcouncil/page.tsx
- adminTypes.ts
- offline/page.tsx
- ClubsTab.tsx
- mockDb.ts
- EventsTab.tsx
- participants/page.tsx
- EventItem
- StudentsTab.tsx
- EventCard.tsx
- app/page.tsx
- SoccerLoader.tsx
- profile/page.tsx
- deploy.sh
- vercel.json
- Modal.tsx
- FootballKicker.tsx
- LiveMobilePreview.tsx
- client.ts
- eslint.config.mjs
- next.config.ts
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `EventItem` - 39 edges
2. `UserSession` - 34 edges
3. `getUsersFromDb()` - 30 edges
4. `readDb()` - 18 edges
5. `getEventsFromDb()` - 18 edges
6. `getTeamsFromDb()` - 17 edges
7. `compilerOptions` - 16 edges
8. `saveUserToDb()` - 16 edges
9. `invalidateCache()` - 11 edges
10. `writeDb()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `AdminEventModalProps` --references--> `EventItem`  [EXTRACTED]
  app/components/AdminEventModal.tsx → app/lib/mockDb.ts
- `AdminSlotModalProps` --references--> `EventItem`  [EXTRACTED]
  app/components/AdminSlotModal.tsx → app/lib/mockDb.ts
- `EventActionsProps` --references--> `EventItem`  [EXTRACTED]
  app/oauthcouncil/components/events/EventActions.tsx → app/lib/mockDb.ts
- `StudentRowProps` --references--> `UserSession`  [EXTRACTED]
  app/oauthcouncil/components/students/StudentRow.tsx → app/lib/mockDb.ts
- `ClubsTabProps` --references--> `EventItem`  [EXTRACTED]
  app/oauthcouncil/components/tabs/ClubsTab.tsx → app/lib/mockDb.ts

## Import Cycles
- None detected.

## Communities (32 total, 7 thin omitted)

### Community 0 - "db.ts"
Cohesion: 0.06
Nodes (66): DELETE(), GET(), POST(), DELETE(), GET(), POST(), PUT(), POST() (+58 more)

### Community 1 - "dependencies"
Cohesion: 0.04
Nodes (44): eslint, eslint-config-next, lucide-react, next, nodemailer, dependencies, lucide-react, next (+36 more)

### Community 2 - "Icons.tsx"
Cohesion: 0.10
Nodes (18): AdminSlotModalProps, CheckCircleIcon(), ClockIcon(), CopyIcon(), CreditCardIcon(), CrownIcon(), FlagIcon(), IconProps (+10 more)

### Community 3 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 4 - "oauthcouncil/page.tsx"
Cohesion: 0.14
Nodes (14): AdminHeaderProps, AdminLoginGate(), AdminLoginGateProps, AdminTabs(), AdminTabsProps, TABS, TabSpec, SettingsTab() (+6 more)

### Community 5 - "adminTypes.ts"
Cohesion: 0.18
Nodes (14): ClubGridProps, ClubIcon(), ClubIconProps, ICONS, FinancialSummaryTableProps, EventTable(), StatusPill(), StatusPillProps (+6 more)

### Community 6 - "offline/page.tsx"
Cohesion: 0.15
Nodes (14): EventPaymentCard(), EventPaymentCardProps, OfflineLoginGate(), OfflineLoginGateProps, RazorpayModal(), RazorpayModalProps, RazorpayOptions, Window (+6 more)

### Community 7 - "ClubsTab.tsx"
Cohesion: 0.18
Nodes (15): ClubGrid(), FinancialSummaryTable(), KpiCard(), KpiCardProps, KpiGrid(), KpiGridProps, SectionCard(), SectionCardProps (+7 more)

### Community 8 - "mockDb.ts"
Cohesion: 0.17
Nodes (11): AuthPage(), ANNOUNCEMENTS, EventRegistrationDetail, FOOTBALL_BRACKET, getUserSession(), INITIAL_EVENTS, loginUser(), MatchBracket (+3 more)

### Community 9 - "EventsTab.tsx"
Cohesion: 0.22
Nodes (14): EventFiltersBar(), EventFiltersProps, EventsTab(), ViewMode, csv(), downloadCsv(), exportEventRegistrationsCSV(), exportSingleEventExcel() (+6 more)

### Community 10 - "participants/page.tsx"
Cohesion: 0.15
Nodes (14): AdminEventModal(), AdminEventModalProps, AdminTeamRosterModal(), BuildingLibraryIcon(), CalendarIcon(), DownloadIcon(), MapPinIcon(), PencilIcon() (+6 more)

### Community 11 - "EventItem"
Cohesion: 0.21
Nodes (14): AdminTeamRosterModalProps, RegisterModalProps, SidebarDrawerProps, DbData, EventItem, TeamItem, Teammate, UserSession (+6 more)

### Community 12 - "StudentsTab.tsx"
Cohesion: 0.25
Nodes (11): EmptyState(), EmptyStateProps, EditStudentModal(), EditStudentModalProps, RegistrationsTab(), RegistrationsTabProps, StudentsTab(), deleteStudent() (+3 more)

### Community 13 - "EventCard.tsx"
Cohesion: 0.18
Nodes (9): EventActionsProps, EventCard(), EventCardProps, getEventPoster(), IconButton(), IconButtonProps, Tone, StudentRow() (+1 more)

### Community 14 - "app/page.tsx"
Cohesion: 0.20
Nodes (8): GuideModal(), GuideModalProps, DramaMasksIcon(), FilterIcon(), SearchIcon(), RegisterModal(), getEvents(), HomePage()

### Community 15 - "SoccerLoader.tsx"
Cohesion: 0.20
Nodes (7): NetworkLossModal(), SoccerBallIcon(), SoccerLoaderProps, geistMono, geistSans, metadata, viewport

### Community 16 - "profile/page.tsx"
Cohesion: 0.29
Nodes (9): ArrowRightIcon(), LogOutIcon(), ShieldCheckIcon(), UserIcon(), XMarkIcon(), SidebarDrawer(), logoutUser(), getEventPoster() (+1 more)

### Community 17 - "deploy.sh"
Cohesion: 0.60
Nodes (5): error(), info(), deploy.sh script, success(), warn()

### Community 18 - "vercel.json"
Cohesion: 0.33
Nodes (5): buildCommand, cleanUrls, framework, headers, $schema

## Knowledge Gaps
- **99 isolated node(s):** `FootballKickerProps`, `IconProps`, `LiveMobilePreviewProps`, `SoccerLoaderProps`, `geistSans` (+94 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EventItem` connect `EventItem` to `db.ts`, `Icons.tsx`, `oauthcouncil/page.tsx`, `adminTypes.ts`, `ClubsTab.tsx`, `mockDb.ts`, `EventsTab.tsx`, `participants/page.tsx`, `StudentsTab.tsx`, `EventCard.tsx`, `app/page.tsx`, `profile/page.tsx`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Why does `UserSession` connect `EventItem` to `db.ts`, `Icons.tsx`, `oauthcouncil/page.tsx`, `adminTypes.ts`, `ClubsTab.tsx`, `mockDb.ts`, `EventsTab.tsx`, `participants/page.tsx`, `StudentsTab.tsx`, `EventCard.tsx`, `app/page.tsx`, `profile/page.tsx`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `RazorpayModal()` connect `offline/page.tsx` to `Icons.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **What connects `FootballKickerProps`, `IconProps`, `LiveMobilePreviewProps` to the rest of the system?**
  _99 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06491885143570537 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `Icons.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._