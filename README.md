# Telegram Live Stream Controller

> A web dashboard to manage Telegram voice-chat live streams, schedule sessions,
> queue audio tracks, and control playback in real time.

**Created by [t.me/zerox6t9](https://t.me/zerox6t9) — RIYAD**

---

## Features

- **Telegram phone-based sign in** — secure MTProto login (code + 2FA password).
- **Stream management** — schedule, start, end, mute, and unmute live voice chats.
- **Audio library** — store reusable tracks with cover art, artist, and duration.
- **Per-stream queue** — add/remove tracks, play, pause, resume, skip, stop.
- **Volume control** — per-stream volume (0–200%).
- **Live dashboard** — current live streams, upcoming schedule, activity feed.
- **Settings** — defaults for volume, language (English / Bengali), auto-join,
  track announcements, mute-on-join.
- **Activity log** — chronological audit trail of every action.

## Tech Stack

- **Frontend**: React 19 + Vite, TailwindCSS v4, Radix UI, TanStack Query, Wouter.
- **Backend**: Express 5, Drizzle ORM, PostgreSQL, Pino logging.
- **API contract**: OpenAPI 3.1 + Orval-generated React Query hooks and Zod schemas.
- **Telegram client**: GramJS (MTProto) — full user-level Telegram client.
- **Monorepo**: pnpm workspaces.

## Project Layout

```
artifacts/
  api-server/            Express API (Telegram + DB)
  tg-stream-control/     React + Vite frontend
lib/
  api-spec/              OpenAPI 3.1 source of truth
  api-client-react/      Generated React Query hooks
  api-zod/               Generated Zod validators
  db/                    Drizzle schema + client
```

## Required Environment Variables

| Variable             | Purpose                                                |
| -------------------- | ------------------------------------------------------ |
| `DATABASE_URL`       | PostgreSQL connection string (auto-set on Replit).     |
| `SESSION_SECRET`     | Cookie signing secret for the auth session.            |
| `TELEGRAM_API_ID`    | Telegram API ID (from <https://my.telegram.org>).      |
| `TELEGRAM_API_HASH`  | Telegram API hash (from <https://my.telegram.org>).    |

> Without `TELEGRAM_API_ID` / `TELEGRAM_API_HASH` the login flow cannot reach
> Telegram's servers. Get them from <https://my.telegram.org/apps>.

## Local Development

```bash
pnpm install
pnpm --filter @workspace/api-spec run codegen   # regenerate hooks/zod
pnpm --filter @workspace/db run push            # push schema to Postgres
pnpm --filter @workspace/api-server run dev     # API on PORT
pnpm --filter @workspace/tg-stream-control run dev   # web on PORT
```

In the Replit workspace, both services run as workflows — start them from the
workflow panel or with `restart_workflow`.

## License

This software is **proprietary** — see [LICENSE](./LICENSE).

> All rights reserved. Copying, redistribution, modification, and forking are
> **strictly prohibited** without prior written permission from the author.

For licensing or permission requests, contact **[t.me/zerox6t9](https://t.me/zerox6t9)** (RIYAD).

---

© 2026 RIYAD — Created by [t.me/zerox6t9](https://t.me/zerox6t9)
