# TTRPG Hub – Product & Technical Specification

## Goal
A modern, self-hostable web app for running fantasy TTRPGs with friends.
Scope: campaign hub, character sheets, rules, messaging, dice, and session tools.
Approach: fast MVP, then scale without redesign.

---

## Core Personas & Roles

### Roles
- DM (Owner / Co-DM)
- Player
- Observer (read-only, optional)
- Admin (site-wide)

### Authorization Model
- Campaign-scoped RBAC
- Fine-grained object permissions:
  - per-character
  - per-channel
  - per-handout
  - per-rule section

---

## MVP Feature Set (Phase 0 → 1)

### 1. Auth & Profiles
- Email/password + OAuth (Google, Discord)
- Email verification, password reset
- Profile: avatar, display name, time zone

### 2. Campaigns
- Create / invite / join / leave
- Owner assigns Co-DMs
- Campaign dashboard:
  - sessions
  - notes
  - handouts
  - quick links

### 3. Character Sheets (System-agnostic)
- Template per ruleset
- Flexible schema (JSON-based)
- Versioned edits + change log
- DM-lockable sections
- Private DM-only notes

### 4. Rules & Documents
- Ruleset library
- Markdown-based docs
- Versioning
- Search
- House rules per campaign (inherit + override)

### 5. Messaging
- Campaign channels
- DM-only channels
- Whispers (DM↔player, player↔player)
- Threads, mentions
- Markdown formatting
- Attachments
- Dice commands inline

### 6. Dice Roller
- Grammar-based parser
- Supported:
  - NdX +/- modifiers
  - advantage / disadvantage
  - exploding dice
  - rerolls
  - keep highest / lowest
  - success counting (>= target)
  - pools
- Dice macros (user + campaign scoped)
- Full breakdown logged with deterministic seed
- Permalinks to rolls

### 7. Session Tools
- Session log (auto-captured from chat + dice)
- Handouts
- Simple initiative tracker (v1)
- Timers

### 8. Search
- Campaign-scoped global search:
  - characters
  - rules
  - handouts
  - chat

### 9. Files
- Upload handouts and images
- Image optimization
- Visibility controls (DM / players / observers)

---

## Near-Term Stretch (Phase 2)
- Realtime presence (online / typing)
- Message reactions
- Static map / scene viewer
- Initiative & conditions tracker v2
- Encounter builder
- Simple compendium (monsters / spells / items)
- Notifications (web push + email)
- Calendar export (iCal)

---

## Tech Stack Options

### Path A: Next.js + Supabase
- Frontend: Next.js (App Router), Tailwind, shadcn/ui
- Backend: Supabase (Postgres, Auth, RLS, Realtime, Storage)
- Pros: fastest MVP
- Cons: vendor coupling

### Path B: Next.js + NestJS + Postgres
- Frontend: Next.js
- Backend: NestJS or Express
- DB: Postgres (Neon / RDS)
- Realtime: WebSockets (Socket.IO)
- Pros: maximum control
- Cons: slower setup

Shared:
- TypeScript everywhere
- Zod for validation
- Playwright (e2e), Vitest/Jest (unit)
- Docker for local dev

---

## High-Level Architecture
- Next.js frontend (SSR + client components)
- API layer with auth + RBAC guards
- Realtime for chat / dice / initiative
- Postgres with ACL tables
- Object storage with signed URLs
- Full-text search via Postgres (upgrade later)

## Data Model (Campaign-Scoped)

User(id, email, handle, time_zone, avatar_url)

Campaign(id, owner_id, name, slug, system_id, visibility, settings_json)

CampaignMember(campaign_id, user_id, role, joined_at)

Ruleset(id, name, version, schema_json, public)

RuleDoc(id, ruleset_id, title, content_md, version, changelog, visibility)

Character(
  id,
  campaign_id,
  owner_id,
  name,
  sheet_json,
  computed_cache_json,
  private_notes,
  visibility,
  version
)

Item / Ability / Spell(id, ruleset_id or campaign_id, data_json)

Channel(id, campaign_id, name, type, visibility)

Message(id, channel_id, author_id, content_md, meta_json, reply_to)

DiceRoll(id, campaign_id, roller_id, formula, result_json, context)

Session(id, campaign_id, title, start_at, end_at, notes_md)

Handout(id, campaign_id, title, content_md or file_ref, visibility)

Invite(id, campaign_id, token_or_email, role, expires_at)

Notification(id, user_id, type, payload, read_at)

AuditLog(id, actor_id, action, target_ref, diff_json, created_at)

Notes:
- All tables scoped by campaign unless global
- Soft delete + audit logging required
- Ruleset schema drives character sheet rendering

---

## API Surface (Logical)

Auth:
- /auth/*

Campaigns:
- CRUD campaigns
- invites
- members

Characters:
- CRUD
- versioning
- visibility
- locking

Rules:
- rulesets
- rule docs
- import / export

Messaging:
- channels
- messages
- threads

Dice:
- /dice/roll (server-validated, seeded)

Sessions:
- CRUD
- export logs

Handouts:
- CRUD
- file uploads (presigned)

Search:
- /search?q= (campaign-scoped)

---

## Dice Engine (Core Rules)
- Grammar-based (no eval)
- Deterministic seed per roll
- Full AST breakdown stored
- Replays must match exactly

## Security, Privacy, Compliance
- Enforce campaign scoping everywhere
- RBAC (campaign roles) + object-level visibility rules
- CSRF protection
- Rate limits per IP and per user
- Secrets via env vars
- Password hashing: Argon2id
- 2FA optional later
- AuditLog for sensitive actions
- Export/delete account controls (GDPR-style)
- Moderation hooks later

---

## DevOps & Hosting

Path A:
- Vercel (Next.js)
- Supabase (DB/Auth/Storage/Realtime)
- CDN caching + image optimization
- Automated backups via Supabase

Path B:
- Frontend: Vercel/Netlify
- Backend: Render/Fly/AWS
- DB: Neon/RDS
- Storage: R2/S3
- Redis for websockets/queues
- Background workers via queues (later)

Local dev:
- Docker Compose (db + admin + mail testing)
- Prisma migrations + seed scripts

---

## Accessibility & Internationalization
- WCAG 2.1 AA
- Keyboard navigation
- Focus management
- ARIA labels
- i18n support (next-intl)
- Time-zone aware scheduling

---

## Analytics & Telemetry
- Privacy-preserving analytics (Plausible/Umami)
- Error tracking (Sentry)
- Feature flags (Unleash)

---

## Import/Export & Interop
- Import from CSV/JSON
- Export campaign zip (rules, characters, logs)
- Future: mapping import from other tools (manual mapping first)

---

## Roadmap

Phase 0:
- Auth
- Campaigns
- Channels + basic chat
- Basic dice roller
- Character templates (JSON)
- File uploads

Phase 1:
- Versioned character sheets
- Rules docs + versioning
- Search
- Initiative tracker v1
- Notifications

Phase 2:
- Presence
- Reactions
- Compendium
- Scene viewer
- Calendar export
- Admin tools

Phase 3:
- VTT-lite: fog-of-war
- Voice/video integrations

## UI Page Map

Public:
- Landing
- Docs
- Sign-in

App:
- Dashboard
- Campaign Home with tabs:
  - Chat
  - Characters
  - Rules
  - Sessions
  - Handouts
  - Settings

Character Sheet:
- Template-driven sections
- Inline dice buttons/commands
- GM locks
- Audit trail

Rules Editor:
- Markdown editor
- Slash commands later
- Cross-links, citations

Dice Panel:
- Roller UI
- History
- Macros

---

## Component Kit
Use shadcn/ui:
- Button, Input, Select
- Dialog / Sheet
- Tabs
- Tooltip
- Dropdown
- Popover
- Command Palette
- Data Table
- Toasts
- Avatar
- Badge
- Skeleton

---

## Testing Strategy
Unit:
- dice parser
- ACL guards
Integration:
- character CRUD with RBAC
E2E (Playwright):
- DM creates campaign
- invites player
- run session: chat + dice + log

---

## Future Ideas
- CRDT live editing (Y.js) for rules/notes
- AI helpers:
  - rules lookup
  - NPC generator
  - session recap
- WebRTC voice/video later

---

## Build Tips (Non-Negotiables)
- Keep text content in markdown
- Sanitize markdown rendering
- Enforce campaign scoping everywhere
- Log every dice roll:
  - seed
  - full breakdown
  - permalink
- Prefer optimistic UI with server confirmation for chat/dice

## Ruleset Architecture (Math-Heavy, Custom Systems)

### Goals
- Deterministic
- Inspectable
- Safe (no eval)
- Fast

---

## Formula DSL (Canonical)

Syntax:
- Excel-like formulas starting with `=`
- Stored in canonical form

Operators:
- Arithmetic: + - * / ^ %
- Comparison: = <> < <= > >=
- Logic: AND OR NOT

Types:
- int, float, bool, string
- enum, set
- array<T>, object
- ref (entity reference)

Fields:
- input
- computed
- derived (read-only)
- flag

Examples:
- =FLOOR(STR/2)+PROF+WEAPON.mod
- =SUM(INVENTORY[*].weight)
- =IF(HP<=0,true,false)

---

## Built-in Functions (v1)

Numeric:
ABS, FLOOR, CEIL, ROUND, TRUNC, CLAMP, MIN, MAX, SUM, AVG

Logic:
IF, SWITCH

Text:
LEN, CONCAT, LOWER, UPPER, FORMAT

Arrays:
COUNT, ANY, ALL, FILTER, MAP, REDUCE, UNIQ

Lookups:
LOOKUP, INDEX, MATCH

Dice (optional, discouraged in sheets):
ROLL("2d6+3")

---

## Constraints & Validation
- Type checking on save
- Range checks (min/max)
- Dependency graph validation (no cycles)
- Lint rules:
  - unused fields
  - constant expressions
- Execution guards:
  - max formula length
  - recursion depth
  - timeouts

---

## Dependency & Recalculation
- Build DAG of computed fields
- Incremental recompute on input change
- Cache computed values
- Cache keyed by ruleset hash
- Deterministic evaluation

## Action Economy & Units

### Core Principle
- Mechanics are **tick-based**, not round-based.
- UI renders rounds for humans; engine runs ticks.

---

## Units & Dimensions

Dimensions:
- distance
- time
- speed = distance / time
- currency (AP)

Base Units:
- distance: ft, m
- time: turn, round, sec
- speed: distance/time

Rules:
- No cross-dimension arithmetic
- Scalar × unit allowed
- Canonical storage: meters + seconds
- Display units per campaign

Helpers:
- UNIT(x,"ft")
- DURATION(x,"turn")
- CONVERT(x,"ft","m")
- SPEED(dist,time)

---

## Action Points (AP)

Fields:
- AP_MAX
- AP_REMAINING
- AP_REGEN_PER_TICK
- TICKS_PER_ROUND

Carryover:
- Full carryover up to AP_MAX
- No banking above cap

Categories:
- Move
- Major
- Minor
- Reaction
- Free

Constraints:
- AP_REMAINING >= COST
- Category limits (e.g. 1 Reaction/round)

---

## Round Resolution Modes

Mode A: Tick Budget
- Round ends after TICKS_PER_ROUND

Mode B: Exhaustion
- All actors have insufficient AP or pass

Engine stores:
- round_id
- tick_id
- timestamps

UI never drives timing logic.

---

## Server Action Validation

POST /actions/attempt:
- validate AP
- validate category limits
- validate units
- apply cooldowns
- emit audit log

Deterministic log:
- actor_id
- action
- ap_spent
- tick_id
- round_id
- ruleset_hash
- seed

---

## Decoupling Mechanics from App

- Rules-as-data (JSON rulesets)
- Pure compute service (/calc, /actions)
- UI is system-agnostic
- Ruleset versioning + hash-based cache
- No redesign required when mechanics change

---

## End of SPEC

