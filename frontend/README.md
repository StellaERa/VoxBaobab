# VoxBaobab Frontend

**A mobile-first PWA for contributors, reviewers and AI builders.**

The frontend is the user-facing layer of VoxBaobab, an open data marketplace on the [Stellar](https://stellar.org) network for African languages. Contributors record and label data, reviewers check submissions, and AI builders browse, preview and licence datasets.

> **Status:** early-stage / pre-alpha. The design below is the target scope. Everything runs on **Stellar Testnet** only and has **not been audited**. VoxBaobab handles voice data, which is sensitive personal data. Read the [Privacy and consent](../README.md#privacy-and-consent) section in the root README before deploying anything.

---

## Table of contents

1. [Frontend overview](#frontend-overview)
2. [User experiences](#user-experiences)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Getting started](#getting-started)
7. [Configuration](#configuration)
8. [Testing](#testing)
9. [Security](#security)
10. [Contributing](#contributing)
11. [License](#license)

---

## Frontend overview

The frontend is a Next.js PWA designed for low-end phones and unreliable connections. It provides:

- Mobile-first recording and task flows
- Offline recording and background upload
- Consent and revocation dashboards
- Earnings, task history and streaks
- Reviewer queues and reputation
- Dataset catalogue, previews and licence downloads
- Wallet connection and XLM payment status

The frontend never stores users' secret keys for Freighter users. A starter wallet uses secure, encrypted custody with clear export options.

---

## User experiences

### Contributors

- Sign up with a phone number or email
- Pick a language and dialect
- Complete a short voice profile
- Record read-aloud and free-speech prompts
- Translate, transcribe and label data
- See accepted work, earnings, task history and streaks
- View every clip's consent uses, release inclusions and revocation status

### Reviewers

- Review clips, translations and transcripts
- Accept, reject or fix work with a reason
- See reputation and higher-paying review access
- Appeal decisions through the language-lead flow

### AI builders

- Browse datasets by language, dialect, hours, speaker diversity and quality
- Preview samples
- Create campaigns with budgets and coverage targets
- Download versioned releases
- Verify Merkle roots
- Pay licence fees and receive signed licence terms and consent reports

### Community

- Language leaderboards and milestone badges
- Community language leads and dialect experts
- Public transparency for payouts, hours collected, coverage and royalty splits

---

## Architecture

```text
PWA client (Next.js)
    │ HTTPS / WebSocket
    ▼
NestJS API
    │
    ├── PostgreSQL
    ├── Redis
    ├── Object storage
    └── Stellar / Soroban
```

- **PWA client:** recording, tasks, offline queue, wallet and dashboards.
- **API:** accounts, tasks, reviews, campaigns, catalogue and licences.
- **Storage:** encrypted audio is stored off-chain.
- **Blockchain:** hashes, consent metadata, campaign state, releases and royalty claims go on-chain.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js, App Router |
| UI | React, TypeScript, Tailwind CSS |
| PWA | Web App Manifest, service worker, offline support |
| Audio | MediaRecorder API, Opus/WebM |
| Wallet | Freighter, starter wallet |
| Auth | Phone or email login, SEP-10 wallet sign-in |
| Data fetching | Fetch API, WebSocket |
| Tooling | pnpm workspaces, ESLint, Prettier, Vitest, Playwright |

---

## Project structure

```text
frontend/
├── app/                    # App Router pages and layouts
├── components/             # Shared and feature UI
├── lib/                    # API clients, auth, wallet and utilities
├── public/                 # Icons and PWA assets
├── e2e/                    # Playwright flows
├── .env.example
└── README.md
```

The exact module names may evolve during pre-alpha. The responsibilities above are the target scope.

---

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- A running VoxBaobab backend
- A Stellar Testnet account
- The Freighter wallet extension for optional wallet connection

### Install

```bash
cd frontend
pnpm install
cp .env.example .env.local
```

### Run

```bash
pnpm dev
```

Open http://localhost:3000.

### Build

```bash
pnpm build
pnpm start
```

---

## Configuration

```bash
# Backend
NEXT_PUBLIC_API_URL=http://localhost:4000
API_PROXY_TARGET=http://localhost:4000

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_GOOGLE_VERIFICATION=
```

The frontend never needs the backend's `JWT_SECRET`. Authentication cookies are attached by the browser and validated by the backend.

For a separately hosted API, set `NEXT_PUBLIC_API_URL` to the API origin and allow the frontend origin in backend CORS settings. For a same-origin proxy, set `API_PROXY_TARGET` and use the frontend's `/api` path for `NEXT_PUBLIC_API_URL`.

---

## Testing

### Unit and component tests

```bash
pnpm test
pnpm test:watch
pnpm test:cov
```

### End-to-end tests

```bash
pnpm test:e2e
```

Tests should cover:

- Recording and offline queue behaviour
- Consent display and revocation
- Authentication and protected routes
- Wallet connection and transaction status
- Reviewer acceptance and rejection flows
- Dataset preview, release verification and licence flows
- Low-end phone and unreliable-network behaviour

---

## Security

- **Keys:** the app never stores Freighter secret keys. Starter-wallet custody is encrypted and exportable.
- **Consent:** consent uses, revocation and honest limits are shown clearly.
- **Data minimisation:** speaker IDs are random and resettable; names and contact details are not included in datasets.
- **Audio:** uploads use authenticated endpoints and short-lived signed URLs.
- **Headers:** apply a baseline Content Security Policy and related security headers to every route.
- **Third-party resources:** allow new scripts, fonts or API origins explicitly in the CSP.
- **Contracts:** Testnet only, unit and property tests, and an independent audit before mainnet.

The frontend is experimental software on a test network, provided as is without warranty.

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/my-frontend-change`
2. Follow the code style (`pnpm lint`) and add tests for new behaviour.
3. Keep API clients, authentication, PWA behaviour and accessibility in sync.
4. Use clear commit messages and open a pull request describing what changed and why.

Good areas to help include accessibility, low-end phone support, offline recording, consent translations, PWA UX and documentation. Native speakers of Nigerian languages are especially welcome to review prompts and consent wording. Please report security and privacy issues privately to the maintainers.

---

## License

MIT, see [LICENSE](../LICENSE). Datasets published through the platform are licensed under the terms set by each release.
