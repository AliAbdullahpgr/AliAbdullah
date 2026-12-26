<p align="center">
  <img src="docs/screenshots/hero.png" alt="Ali Abdullah portfolio hero" width="920" />
</p>

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Live site](https://img.shields.io/badge/Live_site-ali--abdullah--seven.vercel.app-F5E000?style=flat-square)](https://ali-abdullah-seven.vercel.app)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/AliAbdullah?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/AliAbdullah/stargazers)

**Personal portfolio for Ali Abdullah: AI agents, security work, projects, writing, and chat.**

Founding Engineer at VieroMind. The public site is a physics-driven stage with project write-ups, a research replay, and an AI chat that can look up public facts.

[Live site](https://ali-abdullah-seven.vercel.app)  •  [Overview](#overview)  •  [Screenshots](#screenshots)  •  [Features](#features)  •  [Quick Start](#quick-start)  •  [Contributing](#contributing)

---

## Overview

This repository is the source for [Ali Abdullah](https://github.com/AliAbdullahpgr)'s portfolio. Visitors land on an interactive hero, then move through Pentas AI, selected work, jobs, a timeline, Instagram posts, and a contact footer. Separate routes cover the project archive, writing, and a chat page that answers questions about the work.

The public pages read a mix of local portfolio data and a SQLite/libSQL CMS. An authenticated dashboard edits projects, articles, site copy, chat settings, and users.

The live deployment is [ali-abdullah-seven.vercel.app](https://ali-abdullah-seven.vercel.app).

## Screenshots

| ![Hero landing](docs/screenshots/hero.png) | ![Pentas AI section](docs/screenshots/pentas.png) |
| --- | --- |
| Hero landing | Pentas AI |
| ![Projects showcase](docs/screenshots/projects-showcase.png) | ![Experience](docs/screenshots/experience.png) |
| Projects showcase | Experience |
| ![About timeline](docs/screenshots/about.png) | ![Contact footer](docs/screenshots/contact.png) |
| About and timeline | Contact and footer |
| ![Projects archive](docs/screenshots/projects.png) | ![Project detail](docs/screenshots/project-detail.png) |
| Projects archive | Project detail |
| ![Chat](docs/screenshots/chat.png) | ![Writing](docs/screenshots/writing.png) |
| Chat | Writing |

## Features

### Public site

- **Interactive hero**: smashable heading, agent sprites, and a portrait on a physics stage
- **Pentas AI**: featured security-agent demo with chat, terminal, and gateway story
- **Work wall**: hanging project shots that link to case-study pages
- **Experience**: job passes for VieroMind, MNSUAM, Dev Weekends, and Coding Hawks
- **Timeline**: year-by-year story, contest results, and practice-site problem counts
- **Writing**: CMS articles plus Instagram posts
- **Contact**: email, CV, GitHub, LinkedIn, Instagram, YouTube, and LeetCode

### Chat

- **Ask Ali anything**: AI SDK chat with selectable agent skins
- **Fact lookup**: guarded in-memory SQL over public portfolio facts
- **Daily limits**: optional Upstash Redis rate limiting

### Dashboard

- **Better Auth**: email/password and GitHub sign-in for the owner
- **CMS editors**: projects, writing, site copy, chat suggestions, users, and settings
- **Uploads**: UploadThing for dashboard images
- **Audit log**: admin actions recorded in SQLite

### Platform

- **Security headers**: CSP, HSTS, frame denial, and a locked-down permissions policy
- **Health check**: `/api/health` reports database and chat configuration
- **Docker**: standalone Next.js image for container deploys

## Tech Stack

| Layer | Choice |
| --- | --- |
| **App** | Next.js 15 App Router, React 19, TypeScript |
| **Styling** | Tailwind CSS 4, local fonts, custom site CSS |
| **Motion** | Matter.js physics stage and agent sprites |
| **API** | tRPC, React Query, Next.js route handlers |
| **Auth** | Better Auth with the Prisma adapter |
| **Database** | Prisma, SQLite locally, Turso/libSQL in production |
| **Chat** | Vercel AI SDK with a Command Code-compatible model |
| **Package manager** | pnpm 10 |

## Requirements

| | Local development |
| --- | --- |
| **Node.js** | 24.x |
| **pnpm** | 10.14.0 (`packageManager` in `package.json`) |
| **Database** | SQLite file, or a Turso/libSQL URL |
| **Optional** | GitHub OAuth app, Command Code API key, UploadThing token, Upstash Redis |

## Quick Start

These commands were run from a clean clone on Node 24 with pnpm 10.

```bash
git clone https://github.com/AliAbdullahpgr/AliAbdullah.git
cd AliAbdullah
corepack enable
pnpm install
cp .env.example .env
```

Edit `.env` before the next steps:

1. Set `BETTER_AUTH_SECRET` to a random string of at least 32 characters.
2. Set `DATABASE_URL` to an absolute SQLite file URL so Prisma CLI and the libSQL adapter open the same file:

```bash
# from the repository root
pwd
# then put this in .env, using that absolute path:
# DATABASE_URL="file:/absolute/path/to/AliAbdullah/prisma/db.sqlite"
```

Create the schema, seed CMS content, and start the dev server:

```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build and start, using the same `.env`:

```bash
pnpm build
pnpm start
```

Checks:

```bash
pnpm lint
pnpm typecheck
pnpm test:production
pnpm build
```

Dashboard login lives at `/login`. GitHub OAuth needs `BETTER_AUTH_GITHUB_CLIENT_ID` and `BETTER_AUTH_GITHUB_CLIENT_SECRET`. Chat replies need `COMMANDCODE_API_KEY`. Public pages still render without those keys.

## Repository Layout

```text
AliAbdullah/
├── docs/screenshots/     # Desktop captures of the running site
├── prisma/               # Schema, seed data, and admin helpers
├── public/               # Portrait, project shots, logos, CV, research PDF
├── src/
│   ├── app/              # Routes: home, projects, writing, chat, dashboard
│   ├── app/_components/  # Nav, footer, work wall, jobs, timeline, posts
│   ├── app/_stage/       # Physics stage, agents, smash/hang/grow motion
│   ├── components/ui/    # Shared dashboard UI primitives
│   ├── lib/              # Portfolio facts and helpers
│   ├── server/           # Database, auth, CMS reads, chat facts
│   └── styles/           # Global and public-site CSS
├── tests/                # Production contract and chat/fact tests
├── .env.example          # Environment variable template
├── Dockerfile            # Standalone production image
├── package.json
└── README.md
```

## Core Components

- `src/app/page.tsx` — homepage: hero, Pentas, work wall, jobs, banter, timeline, posts
- `src/app/_stage/` — Matter.js stage, agent crew, smashable type, hanging shots
- `src/lib/portfolio.ts` — local project, job, timeline, and link data
- `src/app/projects/` — project archive and case-study pages
- `src/app/writing/` — article list and article pages
- `src/app/chat/` — public chat with agent skins
- `src/app/dashboard/` — authenticated CMS
- `src/server/public-cms.ts` — published projects, articles, and site config
- `src/server/facts.ts` — read-only fact database used by chat
- `prisma/schema.prisma` — Better Auth, CMS, chat, and audit models
- `prisma/seed.ts` — local CMS seed content
- `src/app/api/health/route.ts` — runtime health check

## Contributing

Contributions are welcome.

You can help by:

- reporting bugs with screenshots and reproduction steps
- tightening layout, motion, or accessibility on the public pages
- improving dashboard editing flows
- sending pull requests for focused, well-tested changes

If you are making a larger change, open an issue first so the direction stays aligned with the site.

## License

This repository does not currently include a license file. All rights remain with the author unless a license is added later.

---

**Built by [Ali Abdullah](https://github.com/AliAbdullahpgr)**
