# Monica's portfolio

Two separate parts in one Next.js app:

| Part | URL | Who sees it |
| --- | --- | --- |
| Public portfolio | `/` (Work), `/fun`, `/about`, `/work/…`, `/fun/…` | Everyone |
| Control room (admin) | `/admin` | Only you — password protected, not linked from the site, `noindex` |

MonicaLLM (the chat panel on the right) answers visitors using your Profile,
About, **published** projects, and everything on the admin's MonicaLLM page.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in ADMIN_PASSWORD and ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the
control room. Press **Save** (or ⌘S) in the admin to publish changes.

## Where content lives (for now)

- Text: `data/content.json` (git-ignored; created on first save)
- Images: `data/uploads/` (git-ignored)

This is local-only. Before deploying, storage moves to Supabase (database +
image storage), because hosted servers don't keep files written at runtime.

## Code map

- `src/app/(site)/` — public pages; `src/components/SiteShell.tsx` (nav, header, panel), `Cursor.tsx`, `ChatPanel.tsx`
- `src/app/admin/` — control room pages; `src/components/admin/`
- `src/app/api/chat/route.ts` — MonicaLLM endpoint (Claude, streaming); prompt built in `src/lib/llm-prompt.ts`
- `src/lib/store.ts` — storage layer (swap for Supabase here)
- `src/proxy.ts` + `src/lib/auth.ts` — admin protection
- `personal-llm/` — the original PersonalLLM, kept as a functional reference
