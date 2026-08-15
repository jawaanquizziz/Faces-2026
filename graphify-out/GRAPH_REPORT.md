# Graph Report - C:\Users\Jawaan Santh\Desktop\faces-2026  (2026-08-14)

## Corpus Check
- 105 files · ~134,081 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 627 nodes · 795 edges · 57 communities detected
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 99 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]

## God Nodes (most connected - your core abstractions)
1. `POST()` - 52 edges
2. `GET()` - 31 edges
3. `readDb()` - 22 edges
4. `lucide-react` - 20 edges
5. `writeDb()` - 13 edges
6. `invalidateCache()` - 11 edges
7. `PUT()` - 10 edges
8. `DELETE()` - 9 edges
9. `setCache()` - 9 edges
10. `getUsersFromDb()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `handleAddSlot()` --calls--> `now`  [INFERRED]
  C:\Users\Jawaan Santh\Desktop\faces-2026\app\components\AdminSlotModal.tsx → C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\rateLimit.ts
- `GET()` --calls--> `getSmtpSettingsFromDb()`  [INFERRED]
  C:\Project\Faces-2026\app\api\teams\lookup\route.ts → C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\db.ts
- `POST()` --calls--> `verifyPassword()`  [INFERRED]
  C:\Project\Faces-2026\app\api\offline\razorpay\verify\route.ts → C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\auth.ts
- `POST()` --calls--> `getTransporter()`  [INFERRED]
  C:\Project\Faces-2026\app\api\offline\razorpay\verify\route.ts → C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\email.ts
- `POST()` --calls--> `sendMail()`  [INFERRED]
  C:\Project\Faces-2026\app\api\offline\razorpay\verify\route.ts → C:\Users\Jawaan Santh\Desktop\faces-2026\app\lib\email.ts

## Communities

### Community 0 - "Community 0"

Cohesion: 0.05
Nodes (62): ADMIN_SECRET, ADMIN_TOKEN_TTL_SECONDS, DESK_TOKEN_TTL_SECONDS, extractToken(), hashPassword(), JWT_SECRET, OFFLINE_SECRET, signToken() (+54 more)

### Community 1 - "Community 1"

Cohesion: 0.03
Nodes (76): getEvents(), [activeDay, setActiveDay], activeSession, [allUsers, setAllUsers], [avatarUrl, setAvatarUrl], buildCollapsedTeams(), [categoryTab, setCategoryTab], collapsedTeams (+68 more)

### Community 2 - "Community 2"

Cohesion: 0.04
Nodes (33): computeClubStats(), filterEvents(), inr, totalRegistrations(), totalRevenue(), ICONS, ClubsTab(), EventCard() (+25 more)

### Community 3 - "Community 3"

Cohesion: 0.04
Nodes (46): ANNOUNCEMENTS, cachedEventsInMemory, FOOTBALL_BRACKET, getUserSession(), INITIAL_EVENTS, isClient, loginUser(), logoutUser() (+38 more)

### Community 4 - "Community 4"

Cohesion: 0.05
Nodes (35): [branch, setBranch], cancelled, code, [copiedCode, setCopiedCode], [createdTeamCode, setCreatedTeamCode], data, [enableOnlinePayment, setEnableOnlinePayment], [error, setError] (+27 more)

### Community 5 - "Community 5"

Cohesion: 0.05
Nodes (14): badge, isActive, TABS, TONE, accentText, [isOffline, setIsOffline], [isReloading, setIsReloading], fallbackTimer (+6 more)

### Community 6 - "Community 6"

Cohesion: 0.08
Nodes (17): deleteStudent(), loginAdmin(), updateStudent(), [error, setError], handleSubmit(), [passcode, setPasscode], router, [submitting, setSubmitting] (+9 more)

### Community 7 - "Community 7"

Cohesion: 0.08
Nodes (22): [category, setCategory], [club, setClub], [coordinators, setCoordinators], [date, setDate], [day, setDay], [description, setDescription], endIdx, [error, setError] (+14 more)

### Community 8 - "Community 8"

Cohesion: 0.13
Nodes (12): detail, [error, setError], [isSubstitute, setIsSubstitute], [loading, setLoading], mainMembers, [newBranch, setNewBranch], [newEmail, setNewEmail], [newName, setNewName] (+4 more)

### Community 9 - "Community 9"

Cohesion: 0.14
Nodes (11): adminCount, authCount, badgeStyle, [categoryFilter, setCategoryFilter], [error, setError], filteredLogs, [loading, setLoading], [logs, setLogs] (+3 more)

### Community 10 - "Community 10"

Cohesion: 0.15
Nodes (6): geistMono, geistSans, metadata, viewport, next, nextConfig

### Community 11 - "Community 11"

Cohesion: 0.15
Nodes (9): [enableOnlinePayment, setEnableOnlinePayment], [loading, setLoading], [message, setMessage], [newPassword, setNewPassword], [offlinePassword, setOfflinePassword], [preRegistrationOnly, setPreRegistrationOnly], [saving, setSaving], [savingPayment, setSavingPayment] (+1 more)

### Community 12 - "Community 12"

Cohesion: 0.17
Nodes (9): [error, setError], handleFormSubmit(), inputRef, [loading, setLoading], [query, setQuery], [selectedIndex, setSelectedIndex], selectStudentByRollNo(), [suggestions, setSuggestions] (+1 more)

### Community 13 - "Community 13"

Cohesion: 0.17
Nodes (8): [error, setError], handleAddSlot(), [isLocked, setIsLocked], [loading, setLoading], [newSlotCapacity, setNewSlotCapacity], [newSlotName, setNewSlotName], [newSlotTime, setNewSlotTime], [slots, setSlots]

### Community 14 - "Community 14"

Cohesion: 0.18
Nodes (8): animationFrameId, canvas, canvasRef, ctx, height, particleCount, particles, width

### Community 15 - "Community 15"

Cohesion: 0.18
Nodes (9): [branch, setBranch], data, [error, setError], [fullName, setFullName], [password, setPassword], [phoneNo, setPhoneNo], res, [rollNo, setRollNo] (+1 more)

### Community 16 - "Community 16"
_Unable to determine domain due to missing code entities._
Cohesion: 0.36
Nodes (9): getSmtpSettingsFromDb(), credentialCard(), emailShell(), getTransporter(), isMailerConfigured(), sendMail(), sendRegisteredEventsEmail(), sendWelcomeEmail() (+1 more)

### Community 17 - "Community 17"

Cohesion: 0.25
Nodes (0): 

### Community 18 - "Community 18"

Cohesion: 0.29
Nodes (6): detail, paymentStatus, registrants, substitutes, teamNameDisplay, txnId

### Community 19 - "Community 19"

Cohesion: 0.6
Nodes (3): downloadCsv(), exportEventRegistrationsCSV(), exportStudentsCSV()

### Community 20 - "Community 20"

Cohesion: 0.4
Nodes (4): isSupabaseConfigured, serviceRoleKey, supabaseAdmin, supabaseUrl

### Community 21 - "Community 21"

Cohesion: 0.4
Nodes (4): isSupabaseConfigured, supabase, supabaseAnonKey, supabaseUrl

### Community 22 - "Community 22"

Cohesion: 0.5
Nodes (2): exportSingleEventExcel(), sanitizeSheetName()

### Community 23 - "Community 23"
_Unable to determine domain due to missing code entities._
Cohesion: 0.4
Nodes (4): derivedKey, hash, password, salt

### Community 24 - "Community 24"

Cohesion: 0.5
Nodes (1): REQUIRED_SECRETS

### Community 25 - "Community 25"
_Handles application settings, deployment parameters, and environment-specific configurations._
Cohesion: 0.5
Nodes (0): 

### Community 26 - "Community 26"
_Unable to determine domain due to missing code entities._
Cohesion: 0.67
Nodes (2): eslintConfig, typescript

### Community 27 - "Community 27"
_Unable to determine domain due to missing code entities._
Cohesion: 1.0
Nodes (1): config

### Community 28 - "Community 28"
_Unable to determine domain due to missing code entities._
Cohesion: 1.0
Nodes (0): 

### Community 29 - "Community 29"
_Unable to determine domain due to missing code entities._
Cohesion: 1.0
Nodes (0): 

### Community 30 - "Community 30"
_Unable to determine domain due to missing code entities._
Cohesion: 1.0
Nodes (0): 

### Community 31 - "Community 31"
_Unable to determine domain due to missing code entities._
Cohesion: 1.0
Nodes (0): 

### Community 32 - "Community 32"
_Handles reading and writing comma-separated value files per the RFC‑4180 standard._
Cohesion: 1.0
Nodes (0): 

### Community 33 - "Community 33"
_Represents a document’s structure as a tree of nodes, allowing programmatic manipulation of elements, attributes, and events._
Cohesion: 1.0
Nodes (0): 

### Community 34 - "Community 34"
_Enables iteration over native DOM collections, allowing usage of for‑of loops and array methods._
Cohesion: 1.0
Nodes (1): RFC-4180

### Community 35 - "Community 35"
_The ESNext domain provides infrastructure for utilizing cutting‑edge JavaScript language features, enabling developers to write modern, future‑proof code._
Cohesion: 1.0
Nodes (1): dom

### Community 36 - "Community 36"
_It declares type definitions for Next.js, enabling TypeScript compilation with framework-specific types._
Cohesion: 1.0
Nodes (1): dom.iterable

### Community 37 - "Community 37"
_The domain could not be identified without inspecting the TypeScript files._
Cohesion: 1.0
Nodes (1): esnext

### Community 38 - "Community 38"
_Handles rendering and user interactions for the web application's front-end interface._
Cohesion: 1.0
Nodes (1): next-env.d.ts

### Community 39 - "Community 39"
_Generate TypeScript declarations for pages, API routes, and server components during the Next.js build, enabling type-safe development across the application._
Cohesion: 1.0
Nodes (1): **/*.ts

### Community 40 - "Community 40"
_Provides TypeScript type definitions for Next.js pages and API routes during development, enabling type checking and editor tooling._
Cohesion: 1.0
Nodes (1): **/*.tsx

### Community 41 - "Community 41"
_Defines and organizes reusable TypeScript modules across the application._
Cohesion: 1.0
Nodes (1): .next/types/**/*.ts

### Community 42 - "Community 42"
_The node_modules directory stores third‑party libraries and modules that provide runtime functionality for the application._
Cohesion: 1.0
Nodes (1): .next/dev/types/**/*.ts

### Community 43 - "Community 43"

Cohesion: 1.0
Nodes (1): **/*.mts

### Community 44 - "Community 44"

Cohesion: 1.0
Nodes (1): node_modules

### Community 45 - "Community 45"
_Provides TypeScript definitions for Nodemailer, enabling typed email sending functionality in Node.js projects._
Cohesion: 1.0
Nodes (1): @supabase/ssr

### Community 46 - "Community 46"

Cohesion: 1.0
Nodes (1): @supabase/supabase-js

### Community 47 - "Community 47"
_Provides the interface for rendering React components to the browser's DOM, handling mounting, updating, and unmounting logic._
Cohesion: 1.0
Nodes (1): @types/nodemailer

### Community 48 - "Community 48"
_Enables utility‑first CSS styling in projects by integrating Tailwind with PostCSS._
Cohesion: 1.0
Nodes (1): @upstash/redis

### Community 49 - "Community 49"
_Provides type declarations for Node.js core modules, enabling TypeScript to type-check Node runtime APIs._
Cohesion: 1.0
Nodes (1): react-dom

### Community 50 - "Community 50"
_Provides TypeScript type definitions for the React library, enabling static type checking and IntelliSense for React components._
Cohesion: 1.0
Nodes (1): @tailwindcss/postcss

### Community 51 - "Community 51"
_Provides TypeScript type definitions for React's DOM rendering API, enabling type safety and editor IntelliSense in React applications._
Cohesion: 1.0
Nodes (1): @types/node

### Community 52 - "Community 52"
_It analyzes source code to enforce coding standards and detect potential errors._
Cohesion: 1.0
Nodes (1): @types/react

### Community 53 - "Community 53"
_Provides ESLint rules and settings tailored for Next.js projects to enforce coding standards and best practices._
Cohesion: 1.0
Nodes (1): @types/react-dom

### Community 54 - "Community 54"
_Provides low-level utility classes for styling UI elements in web applications._
Cohesion: 1.0
Nodes (1): eslint

### Community 55 - "Community 55"
_Provides low-level utility classes for styling UI elements in web applications._
Cohesion: 1.0
Nodes (1): eslint-config-next

### Community 56 - "Community 56"
_Provides low-level utility classes for styling UI elements in web applications._
Cohesion: 1.0
Nodes (1): tailwindcss

## Knowledge Gaps
- **313 isolated node(s):** `eslintConfig`, `nextConfig`, `config`, `geistSans`, `geistMono` (+308 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 27`** (2 nodes): `postcss.config.mjs`, `config`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (2 nodes): `server.ts`, `createClient()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (2 nodes): `EventFilters.tsx`, `EventFiltersBar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (1 nodes): `ClubGrid.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (1 nodes): `FinancialSummaryTable.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (1 nodes): `adminTypes.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (1 nodes): `RFC-4180`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (1 nodes): `dom`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (1 nodes): `dom.iterable`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (1 nodes): `esnext`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (1 nodes): `**/*.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 40`** (1 nodes): `**/*.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (1 nodes): `.next/types/**/*.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (1 nodes): `.next/dev/types/**/*.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (1 nodes): `**/*.mts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 44`** (1 nodes): `node_modules`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 45`** (1 nodes): `@supabase/ssr`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 46`** (1 nodes): `@supabase/supabase-js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (1 nodes): `@types/nodemailer`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 48`** (1 nodes): `@upstash/redis`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (1 nodes): `react-dom`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (1 nodes): `@tailwindcss/postcss`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (1 nodes): `@types/node`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (1 nodes): `@types/react`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (1 nodes): `@types/react-dom`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 54`** (1 nodes): `eslint`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 55`** (1 nodes): `eslint-config-next`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 56`** (1 nodes): `tailwindcss`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.