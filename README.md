# VoxBaobab

**Get paid in XLM for teaching AI your language.**

VoxBaobab is an open data marketplace on the [Stellar](https://stellar.org) network for African languages. Contributors record their voice, translate sentences and label data, and earn XLM. AI builders license the resulting datasets, and the revenue flows back to the people whose voices made the data possible.

> **Status:** early-stage / pre-alpha. The design below is the target scope. Everything runs on **Stellar Testnet** only and has **not been audited**. VoxBaobab handles voice data, which is sensitive personal data. Read the [Privacy and consent](#privacy-and-consent) section before deploying anything.

---

## Table of contents

1. [The problem](#the-problem)
2. [The solution](#the-solution)
3. [Unique features](#unique-features)
4. [Core features](#core-features)
5. [Earning XLM](#earning-xlm)
6. [How it works](#how-it-works)
7. [Quality control](#quality-control)
8. [Architecture](#architecture)
9. [Tech stack](#tech-stack)
10. [Smart contracts](#smart-contracts)
11. [Data model](#data-model)
12. [Privacy and consent](#privacy-and-consent)
13. [Security](#security)
14. [Project structure](#project-structure)
15. [Getting started](#getting-started)
16. [Environment variables](#environment-variables)
17. [Roadmap](#roadmap)
18. [Contributing](#contributing)
19. [Disclaimer](#disclaimer)
20. [License](#license)

---

## The problem

- Voice assistants, translation tools and AI chatbots work poorly in Yoruba, Hausa, Igbo, Nigerian Pidgin and hundreds of other African languages, because there is very little good training data.
- The data that does exist is often collected without paying the speakers, with unclear consent, and with little coverage of regional dialects and accents.
- Speakers have no control over how their voice is used once it is uploaded, and no share in the money it earns.
- AI builders struggle to find clean, licensed, well-labelled data that respects local communities.

## The solution

VoxBaobab turns language into a fair, transparent marketplace:

- **Contributors** record prompts, translate, transcribe and label, and get paid in XLM for accepted work.
- **Reviewers** check other people's work and earn for accurate reviews.
- **AI builders** browse datasets, license them, and know exactly where the data came from and what consent covers it.
- **Stellar** provides fast, low-fee micropayments, so small tasks are worth doing, and an auditable record of consent and royalties.

---

## Unique features

### 1. Scarcity-priced bounties and the dialect coverage map

Most data platforms pay a flat rate, so contributors pile into the easiest languages and the dataset ends up lopsided. VoxBaobab prices work by how badly the data is needed.

- A **live coverage map** shows which languages, dialects (for example Ijebu versus Ekiti Yoruba), accents, age groups, genders and topics are under-represented, measured against targets set by dataset buyers and the community.
- Every task type has a **base bounty**. The actual bounty rises automatically where coverage is low and falls where it is plentiful:

```
scarcity   = clamp(1 - (collected / target), 0, 1)
bounty     = clamp(base × (1 + k × scarcity), min_bounty, max_bounty)
```

- `k`, the min and max, and the update interval (hourly or daily) are set per campaign. A campaign budget cap stops spending from running away.
- Contributors see "high demand" badges and personalised suggestions such as "Egba Yoruba, healthcare topics, women speakers: 2.4× bounty".
- The bounty parameters and every price change are published, so pricing is transparent and can't be quietly changed to favour anyone.

**Why it matters:** the crowd is steered toward the gaps, so the dataset becomes balanced, more useful to buyers, and fairer to speakers of smaller dialects.

### 2. Revocable consent and per-clip royalties

Each recording carries its own consent record, and contributors keep control.

- **Consent record:** when a contributor submits a clip, a consent record is created with the hash of the consent text they agreed to, its version, the permitted uses (for example speech recognition, text-to-speech, research only, commercial), the clip's hash and a timestamp. Only hashes and metadata go on-chain. The audio never does.
- **Revocation:** a contributor can revoke consent at any time in one tap. Revoked clips are excluded from **all future dataset releases**, flagged in the registry, and buyers of earlier releases are notified and contractually required to stop using those clips in new training runs.
- **Versioned releases:** every dataset release is a manifest with a Merkle root of the clip hashes it contains, so anyone can verify exactly which clips are in which version.
- **Per-clip royalties:** when a buyer pays for a licence, the payment is split automatically among the contributors whose clips are in that release, weighted by clip duration and quality score, with the reviewers' and platform shares taken first. Contributors claim their royalties with a Merkle proof.
- **Honest limits:** once a buyer has a copy, VoxBaobab cannot technically delete it from their systems. Revocation is enforced through licence terms, audit logs and exclusion from future versions, and the platform says so clearly in the consent screen.

**Why it matters:** speakers get ongoing income and real control over their voice, and buyers get a clean, auditable chain of consent.

---

## Core features

### For contributors
- Sign up with a phone number or email, and a starter wallet with optional connection to Freighter.
- Pick a language and dialect, and complete a short voice-profile setup (age range, region, accent, optional gender).
- Task types:
  - **Read aloud:** record a shown sentence.
  - **Free speech:** answer a prompt in your own words.
  - **Translate:** English to a local language, or the reverse.
  - **Transcribe:** write down an audio clip.
  - **Label:** dialect, topic, sentiment, background noise.
- A mobile-first **PWA** that works on low-end phones, with offline recording and background upload when the connection returns.
- Earnings dashboard, task history and streaks.
- Consent dashboard: see every clip, its permitted uses, its release inclusions and revoke consent.

### For reviewers
- Review queue for clips, translations and transcripts.
- Accept, reject or fix with a reason.
- Reviewer reputation score, with higher trust unlocking higher-paying reviews.

### For AI builders (dataset buyers)
- Dataset catalogue with language, dialect, hours, speaker diversity, quality score and licence terms.
- Create **campaigns** to request data that doesn't exist yet, with a budget and coverage targets.
- Preview samples, download versioned releases, and verify the Merkle root.
- Pay a licence fee in XLM or USDC, and receive a signed licence and a consent report.

### For the community
- Language leaderboards and milestone badges.
- Community language leads who can vouch for dialect experts.
- Public transparency page: total paid out, hours collected, coverage map and royalty splits.

---

## Earning XLM

| Who | How they earn | Paid from |
|---|---|---|
| Contributor | Bounty for each accepted recording, translation, transcript or label (scarcity-priced) | Campaign budget |
| Contributor | **Royalties** each time a release containing their clips is licensed | Licence fees |
| Reviewer | Fee for each accurate review (matches the final consensus) | Campaign budget |
| Language lead | Share of the bounty for vouching for and coaching new contributors | Platform pool |
| Anyone | Referral reward when an invited user completes a number of accepted tasks | Platform pool |
| Contributor | Streak and milestone bonuses | Platform pool |
| Moderator | Reward for upheld reports (fake recordings, spam, bad actors) | Platform pool |

**Platform fee:** a small percentage of each licence sale and campaign (configurable, default 5%) funds the platform pool.

**Anti-abuse rules:** rewards are only paid after quality review, with daily task caps, new-account cooldowns, duplicate-audio detection and speaker-verification checks to catch one person posing as many.

---

## How it works

```
Buyer creates campaign (language, dialect, topic, budget, targets)
        │
        ▼
Scarcity engine sets bounties from the coverage map  ◄──────┐
        │                                                    │
        ▼                                                    │
Contributors complete tasks + sign consent record            │
        │                                                    │
        ▼                                                    │
Auto-checks ──► Peer review ──► Accepted / rejected          │
        │                                                    │
        ▼                                                    │
Bounty paid in XLM; clip joins the pool ─── coverage ────────┘
        │
        ▼
Dataset release (manifest + Merkle root, excludes revoked clips)
        │
        ▼
Buyer pays licence ──► Royalty splitter ──► Contributors claim XLM
```

---

## Quality control

1. **Automatic checks:** duration, silence, clipping, background noise, file format, and a speech-to-text check that the audio matches the prompt.
2. **Duplicate and spoof detection:** audio fingerprinting to catch repeated or copied clips, and speaker embeddings to detect one person using many accounts.
3. **Peer review:** each item goes to several independent reviewers, and the majority decides. Reviewers are also tested with hidden gold-standard items.
4. **Reputation:** contributors and reviewers earn a score from accepted work and review accuracy. A higher score unlocks better tasks, and repeated bad work lowers it.
5. **Quality score per clip:** combines automatic checks and reviewer ratings, and feeds into royalty weighting.
6. **Appeals:** contributors can challenge a rejection, and a language lead makes the final call.

---

## Architecture

```
┌──────────────┐    HTTPS / WebSocket    ┌───────────────────┐
│  PWA client  │ ◄─────────────────────► │    API server     │
│  (Next.js)   │                         │  (Node / NestJS)  │
└──────┬───────┘                         └───┬────┬─────┬────┘
       │ wallet                              │    │     │
       ▼                                     ▼    ▼     ▼
┌──────────────┐                    ┌─────────┐ ┌────────┐ ┌────────────┐
│   Stellar    │◄── RPC / Horizon ──┤ Indexer │ │Postgres│ │Object store│
│  + Soroban   │                    └─────────┘ │ + Redis│ │(audio, enc)│
└──────────────┘                         ▲      └────────┘ └────────────┘
                                         │
                                ┌────────┴────────┐
                                │ Workers         │
                                │ audio QC, ASR,  │
                                │ fingerprinting, │
                                │ scarcity engine,│
                                │ release builder │
                                └─────────────────┘
```

- **PWA client:** recording, tasks, offline queue, wallet and dashboards.
- **API server:** accounts, tasks, reviews, campaigns, catalogue, licences.
- **Workers:** audio checks, transcription checks, duplicate and speaker detection, the scarcity engine and the dataset release builder.
- **Indexer:** syncs contract events (bounty payments, consent changes, royalty claims) into the database.
- **Storage:** audio is stored encrypted off-chain. Only hashes and metadata go on-chain.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, PWA with offline support |
| Audio | MediaRecorder API, Opus/WebM, ffmpeg on the server |
| Backend | Node.js with NestJS, TypeScript |
| Database | PostgreSQL (Prisma), Redis and BullMQ for queues |
| Storage | S3-compatible object storage, encrypted at rest |
| Blockchain | Stellar SDK, Soroban smart contracts in Rust |
| Wallet | Freighter, plus a starter wallet for first-time users |
| ML tooling | Open speech-to-text models for checks, audio fingerprinting, speaker embeddings |
| Auth | Phone or email login, SEP-10 wallet sign-in |
| Tooling | pnpm workspaces, ESLint, Prettier, Vitest, GitHub Actions |

---

## Smart contracts

Written in Rust for Soroban, in `/contracts`:

1. **`bounty-pool`**
   - `create_campaign(buyer, token, budget, targets, params)`
   - `set_rates(campaign_id, rates)`: updates bounty rates from the scarcity engine within the campaign's allowed min and max
   - `pay_bounty(campaign_id, contributor, amount, clip_hash)`: pays an accepted task
   - `close_campaign(campaign_id)`: refunds any remaining budget
2. **`consent-registry`**
   - `record(clip_hash, contributor, consent_version, scopes)`
   - `revoke(clip_hash)`: callable only by the contributor
   - `status(clip_hash)`: returns active or revoked, with the time
3. **`release-registry`**
   - `publish(dataset_id, version, merkle_root, license_terms_hash)`
   - Lets anyone verify which clip hashes are in a release.
4. **`royalty-splitter`**
   - `license(dataset_id, version, buyer, amount)`: takes payment and records the royalty root
   - `claim(dataset_id, version, contributor, amount, proof)`: a contributor claims with a Merkle proof
   - Applies platform and reviewer shares first.

Every contract must be tested on Testnet, fuzzed and independently audited before any mainnet use.

---

## Data model

Main entities (simplified):

- `User` (id, role: contributor | reviewer | buyer | lead | admin, phone, email, wallet_address, created_at)
- `SpeakerProfile` (user_id, language, dialect, region, age_range, accent, gender_optional)
- `Language` and `Dialect` (id, name, parent_id, coverage_target)
- `Campaign` (id, buyer_id, language_id, dialect_id, topic, budget, targets, k, min_bounty, max_bounty, status)
- `Task` (id, campaign_id, type, prompt, base_bounty, current_bounty)
- `Submission` (id, task_id, contributor_id, audio_key, clip_hash, duration, status, quality_score)
- `ConsentRecord` (id, submission_id, consent_version, scopes[], tx_hash, status, revoked_at)
- `Review` (id, submission_id, reviewer_id, verdict, reason)
- `CoverageCell` (language, dialect, accent, age_range, gender, topic, collected, target)
- `Dataset` and `Release` (id, version, manifest, merkle_root, clip_count, hours)
- `License` (id, release_id, buyer_id, amount, tx_hash, terms_hash)
- `RoyaltyClaim` (id, release_id, contributor_id, amount, claimed_at, tx_hash)
- `Payment` (id, type, user_id, amount, tx_hash, status)
- `Report` and `Notification`

---

## Privacy and consent

Voice is **biometric personal data**. VoxBaobab is designed around this from the start:

- **Informed consent:** a plain-language consent screen in the contributor's own language, with audio explanation for people who can't read easily. Contributors choose the permitted uses, and consent is versioned.
- **Adults only:** age confirmation at sign-up, and no clips from minors.
- **Revocation:** one tap in the consent dashboard. See [Unique features](#2-revocable-consent-and-per-clip-royalties) for what revocation does and its honest limits.
- **Data minimisation:** no names or contact details are included in datasets. Speaker IDs are random and resettable.
- **Optional voice masking:** contributors can allow a privacy-preserving transformation for buyers who don't need the original voice.
- **Nothing sensitive on-chain:** no audio, names or contact details, only hashes and metadata.
- **Regulation:** follow the Nigeria Data Protection Act (NDPA) and any rules that apply where contributors and buyers live. Get legal review before collecting real data.
- **Buyer obligations:** licences require buyers to honour revocation notices, not attempt re-identification, and not use data for surveillance or impersonation.

---

## Security

- **Keys:** the app never stores users' secret keys in the browser for Freighter users. The starter wallet uses secure, encrypted custody with clear export options.
- **Backend signer:** the bounty and rate-setting signer sits in a secrets manager, with per-campaign and per-day spending limits.
- **Payments:** funds are only paid from escrowed campaign budgets, so a buyer can't fail to pay after work is done.
- **Access control:** audio is served only through short-lived signed URLs, and buyers only get data released under their licence.
- **Abuse prevention:** rate limits, duplicate and speaker checks, reward caps and a moderation queue.
- **Contracts:** unit and property tests, an independent audit before mainnet.

---

## Project structure

```
voxbaobab/
├── apps/
│   ├── web/                # Next.js PWA (contributors, reviewers, buyers)
│   └── api/                # NestJS backend (REST + WebSocket)
├── packages/
│   ├── ui/                 # Shared UI components
│   ├── sdk/                # TypeScript client for contracts and API
│   └── config/             # Shared ESLint, TS and Tailwind config
├── contracts/
│   ├── bounty-pool/
│   ├── consent-registry/
│   ├── release-registry/
│   └── royalty-splitter/
├── services/
│   ├── indexer/            # Soroban/Horizon event indexer
│   ├── workers/            # Audio QC, duplicate/speaker checks, releases
│   └── scarcity-engine/    # Coverage map and bounty pricing
├── docs/                   # Architecture notes, consent text, data card template
├── .github/workflows/      # CI
├── .env.example
└── README.md
```

---

## Getting started

### Prerequisites

- Node.js 20+ and pnpm
- Rust and the Stellar CLI (for contracts)
- PostgreSQL 15+, Redis and ffmpeg
- A Stellar Testnet account and the [Freighter](https://www.freighter.app/) wallet extension

### Install

```bash
git clone https://github.com/<your-org>/voxbaobab.git
cd voxbaobab
pnpm install
cp .env.example .env
```

### Database

```bash
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed
```

### Contracts (Testnet)

```bash
cd contracts/bounty-pool
stellar contract build
stellar contract deploy \
  --wasm target/wasm32v1-none/release/bounty_pool.wasm \
  --source <your-identity> --network testnet
```

Repeat for each contract and add the deployed IDs to `.env`.

### Run

```bash
pnpm dev            # starts web, api, workers and indexer
```

- Web: http://localhost:3000
- API: http://localhost:4000

### Test

```bash
pnpm test           # frontend, backend and worker tests
cargo test          # contract tests, run inside each contracts/* folder
```

---

## Environment variables

```
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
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

## Roadmap

**Phase 1: MVP (Testnet)**
- Contributor sign-up, voice profile and read-aloud tasks
- Offline-first recording and upload
- Automatic audio checks and basic peer review
- Bounty payments in XLM from campaign budgets
- One language pilot (for example Nigerian Pidgin or Yoruba)

**Phase 2: The two signature features**
- Coverage map and scarcity-priced bounties
- Consent registry, consent dashboard and revocation
- Versioned dataset releases with Merkle roots
- Royalty splitter and claims

**Phase 3: Marketplace**
- Dataset catalogue, buyer campaigns and licensing
- Translate, transcribe and label tasks
- Reviewer and language-lead reputation
- Hausa and Igbo support

**Phase 4: Production**
- Speaker verification and stronger fraud detection
- WhatsApp voice-note contributions and low-data mode
- Security audit, legal and privacy review
- NGN on/off-ramp and mainnet launch

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/my-change`
2. Follow the code style (`pnpm lint`) and add tests for new behaviour.
3. Use clear commit messages (Conventional Commits recommended).
4. Open a pull request describing what changed and why.

Good areas to help: contract tests, the scarcity engine, audio quality checks, accessibility, translations of the consent text and documentation. Native speakers of Nigerian languages are especially welcome to help review prompts and consent wording. Please report security and privacy issues privately to the maintainers.

---

## Disclaimer

VoxBaobab is experimental software on a test network, provided as is without warranty. Collecting and licensing voice data carries legal and ethical responsibilities, so get proper legal and privacy review before running it with real contributors or real money.

---

## License

MIT, see [LICENSE](./LICENSE). Datasets published through the platform are licensed under the terms set by each release.