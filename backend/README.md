# VoxBaobab Backend

**The API, workers and indexer behind the VoxBaobab marketplace.**

The backend is the server-side layer of VoxBaobab, an open data marketplace on the [Stellar](https://stellar.org) network for African languages. It manages accounts, tasks, reviews, campaigns, consent, dataset releases, licences and payments.

> **Status:** early-stage / pre-alpha. The design below is the target scope. Everything runs on **Stellar Testnet** only and has **not been audited**. VoxBaobab handles voice data, which is sensitive personal data. Read the [Privacy and consent](../README.md#privacy-and-consent) section in the root README before deploying anything.

---

## Table of contents

1. [Backend overview](#backend-overview)
2. [Core responsibilities](#core-responsibilities)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [Getting started](#getting-started)
7. [Environment variables](#environment-variables)
8. [Database](#database)
9. [Testing](#testing)
10. [Security](#security)
11. [Contributing](#contributing)
12. [License](#license)

---

## Backend overview

The backend connects the PWA to PostgreSQL, Redis, object storage, Stellar and the Soroban contracts. It is responsible for application state and orchestration, while the contracts provide auditable on-chain records for campaign budgets, consent, releases and royalties.

The backend should keep the following data:

- Accounts and contributor speaker profiles
- Campaigns, tasks and submissions
- Reviews, quality scores and reputation
- Consent records and revocation state
- Dataset manifests and release versions
- Licence records and royalty claims
- Payment and transaction records

---

## Core responsibilities

### Accounts and authentication

- Phone or email sign-up and login
- SEP-10 wallet sign-in
- Starter wallet creation and optional Freighter connection
- JWTs, session cookies and role-based access

### Tasks and submissions

- Read aloud, free speech, translation, transcription and label tasks
- Offline upload reconciliation
- Submission hashes, duration and quality scores
- Duplicate audio and speaker-verification checks

### Reviews and quality

- Review queue and consensus decisions
- Automatic audio checks and speech-to-text checks
- Reviewer reputation and hidden gold-standard items
- Appeals and language-lead decisions

### Campaigns and scarcity

- Buyer campaigns, coverage targets and budgets
- Coverage map updates
- Scarcity-priced bounty calculations
- Campaign budget caps and refunds

### Consent and releases

- Versioned consent text and permitted scopes
- Clip consent records and revocation
- Dataset manifests and Merkle roots
- Revoked-clip exclusion from future releases

### Payments and royalties

- Campaign bounty payments in XLM
- Licence payments in XLM or USDC
- Platform and reviewer shares
- Merkle-proof royalty claims
- Payment and transaction audit records

---

## Architecture

```text
PWA client
    │ HTTPS / WebSocket
    ▼
NestJS API
    │
    ├── PostgreSQL + Prisma
    ├── Redis + BullMQ
    ├── S3-compatible object storage
    ├── Stellar SDK / Soroban RPC / Horizon
    └── Workers
         ├── audio QC
         ├── ASR checks
         ├── duplicate / speaker checks
         ├── scarcity engine
         └── release builder
```

- **API:** accounts, tasks, reviews, campaigns, catalogue, licences and consent.
- **Workers:** audio checks, transcription checks, duplicate and speaker detection, scarcity pricing and release building.
- **Indexer:** syncs contract events for bounties, consent changes and royalty claims.
- **Storage:** encrypted audio and manifests are stored off-chain; hashes and metadata go on-chain.

---

## Tech stack

| Layer | Choice |
|---|---|
| Runtime | Node.js, TypeScript |
| Framework | NestJS |
| Database | PostgreSQL, Prisma |
| Cache and queues | Redis, BullMQ |
| Storage | S3-compatible object storage, encrypted at rest |
| Blockchain | Stellar SDK, Soroban RPC, Horizon |
| Contracts | Rust, Soroban |
| Audio tooling | ffmpeg, Open speech-to-text models |
| ML tooling | Audio fingerprinting, speaker embeddings |
| Auth | Phone or email login, JWT, SEP-10 wallet sign-in |
| Tooling | pnpm workspaces, ESLint, Prettier, Vitest, GitHub Actions |

---

## Project structure

```text
backend/
├── src/
│   ├── auth/                 # Login, registration and wallet sign-in
│   ├── campaigns/            # Buyer campaigns and coverage targets
│   ├── tasks/                # Task catalogue and submissions
│   ├── reviews/              # Review queue and consensus
│   ├── consent/              # Consent records and revocation
│   ├── releases/             # Dataset manifests and Merkle roots
│   ├── payments/             # Bounties, licences and royalties
│   ├── workers/              # Audio QC and background jobs
│   └── database/             # Prisma schema and migrations
├── scripts/
├── .env.example
└── README.md
```

The exact module names may evolve during pre-alpha. The responsibilities above are the target scope.

---

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL 15+
- Redis
- ffmpeg
- A Stellar Testnet account

### Install

```bash
cd backend
pnpm install
cp .env.example .env
```

### Run

```bash
pnpm start:dev
```

- API: http://localhost:4000
- WebSocket: the API origin

### Build

```bash
pnpm build
pnpm start:prod
```

---

## Environment variables

```bash
# App
API_URL=http://localhost:4000
JWT_SECRET=change-me

# Database and queues
DATABASE_URL=postgresql://user:pass@localhost:5432/voxbaobab
REDIS_URL=redis://localhost:6379

# Storage
S3_ENDPOINT=
S3_BUCKET=
S3_ACCESS_KEY=
S3_SECRET_KEY=
AUDIO_ENCRYPTION_KEY=       # keep in a secrets manager

# Stellar
STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
BOUNTY_POOL_CONTRACT_ID=
CONSENT_REGISTRY_CONTRACT_ID=
RELEASE_REGISTRY_CONTRACT_ID=
ROYALTY_SPLITTER_CONTRACT_ID=
RATE_SIGNER_SECRET=         # never commit

# Scarcity engine
SCARCITY_UPDATE_INTERVAL_MINUTES=60
DEFAULT_K=1.5

# Messaging
SMS_API_KEY=
EMAIL_API_KEY=
```

Never commit real keys. Use Testnet funds and test data only.

---

## Database

Apply checked-in migrations before starting an environment:

```bash
pnpm prisma migrate dev
pnpm prisma db seed
```

Create migrations after changing the Prisma schema:

```bash
pnpm prisma migrate dev --name descriptive_name
```

Do not use schema synchronization or edit an already-applied migration.

---

## Testing

```bash
pnpm test
pnpm test:e2e
pnpm test:cov
```

Tests should cover:

- Authentication and role authorization
- Task submission and offline upload reconciliation
- Review consensus and reputation
- Scarcity pricing and campaign budget caps
- Consent recording and revocation
- Contract ABI mappings and error handling
- Licence and royalty claim flows
- Payment idempotency and transaction recovery

---

## Security

- **Keys:** the backend signer secret sits in a secrets manager with per-campaign and per-day limits.
- **Payments:** funds are only paid from escrowed campaign budgets.
- **Access control:** audio is served only through short-lived signed URLs.
- **Authentication:** JWTs and cookies are validated on every protected route.
- **Abuse prevention:** rate limits, duplicate and speaker checks, reward caps and moderation queues.
- **Contracts:** unit and property tests, Testnet integration tests and an independent audit before mainnet.
- **Data:** no audio, names or contact details go on-chain.

The backend is experimental software on a test network, provided as is without warranty.

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/my-backend-change`
2. Follow the code style (`pnpm lint`) and add tests for new behaviour.
3. Keep API contracts, database migrations, workers and contract ABI mappings in sync.
4. Use clear commit messages and open a pull request describing what changed and why.

Good areas to help include audio quality checks, scarcity pricing, consent flows, accessibility, translations and documentation. Please report security and privacy issues privately to the maintainers.

---

## License

MIT, see [LICENSE](../LICENSE). Datasets published through the platform are licensed under the terms set by each release.
