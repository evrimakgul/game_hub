# Game Hub Phase-0 MVP

Next.js (App Router) + Supabase MVP for:
- Auth
- Campaign create/list
- Channel list
- Messages send/read (markdown)
- `/roll` dice command with DB breakdown

## 1. Prerequisites

- Node.js 20+
- A Supabase project

## 2. Configure Supabase

Run `supabase/schema.sql` in the Supabase SQL editor.

In Supabase Auth settings:
- enable Email auth
- optionally enable Google + Discord OAuth providers
- set site URL to `http://localhost:3000`
- add redirect URL `http://localhost:3000/auth/callback`

## 3. Environment variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 4. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Notes

- Creating a campaign auto-adds the owner as `dm` in `campaign_members`.
- Creating a campaign also seeds channels: `general`, `ooc`, `dm`.
- In chat, type `/roll 1d20+5` to roll dice; breakdown is persisted in `dice_rolls` and echoed as a message.
