# VoxBaobab Smart Contracts

**Soroban contracts for transparent bounties, consent, releases and royalties.**

The contract workspace is the on-chain layer of VoxBaobab, an open data marketplace on the [Stellar](https://stellar.org) network for African languages. Contracts record consent status, campaign budgets, dataset releases and royalty claims. Audio and personal data stay off-chain.

> **Status:** early-stage / pre-alpha. The design below is the target scope. Everything runs on **Stellar Testnet** only and has **not been audited**. VoxBaobab handles voice data, which is sensitive personal data. Read the [Privacy and consent](../README.md#privacy-and-consent) section in the root README before deploying anything.

---

## Table of contents

1. [Contract overview](#contract-overview)
2. [Contract workspace](#contract-workspace)
3. [Backend interface](#backend-interface)
4. [On-chain and off-chain boundaries](#on-chain-and-off-chain-boundaries)
5. [Tech stack](#tech-stack)
6. [Getting started](#getting-started)
7. [Environment variables](#environment-variables)
8. [Testing](#testing)
9. [Security](#security)
10. [Contributing](#contributing)
11. [License](#license)

---

## Contract overview

The contract workspace implements the auditable parts of the VoxBaobab marketplace:

- Campaign budgets and scarcity-priced bounty payments
- Contributor consent records and revocation
- Versioned dataset release manifests
- Licence payments and per-clip royalty claims

The contracts use hashes and metadata on-chain. Audio, names, contact details and consent text are stored off-chain.

---

## Contract workspace

Written in Rust for Soroban:

### `bounty-pool`

Manages campaign escrow and accepted-task payments.

- `create_campaign(buyer, token, budget, targets, params)`
- `set_rates(campaign_id, rates)`
- `pay_bounty(campaign_id, contributor, amount, clip_hash)`
- `close_campaign(campaign_id)`

The scarcity engine updates bounty rates within the campaign's configured minimum and maximum. A campaign budget cap limits spending, and closing a campaign refunds any remaining budget.

### `consent-registry`

Records consent for individual clips and allows contributors to revoke it.

- `record(clip_hash, contributor, consent_version, scopes)`
- `revoke(clip_hash)`
- `status(clip_hash)`

The registry stores the clip hash, contributor, consent version, permitted scopes, timestamp and revocation status. The consent text itself is hashed and versioned off-chain.

### `release-registry`

Publishes versioned dataset releases.

- `publish(dataset_id, version, merkle_root, license_terms_hash)`

The Merkle root lets anyone verify which clip hashes are in a release. Revoked clips are excluded from future releases.

### `royalty-splitter`

Records licence payments and lets contributors claim royalties.

- `license(dataset_id, version, buyer, amount)`
- `claim(dataset_id, version, contributor, amount, proof)`

The platform and reviewer shares are taken first. A contributor claims their share with a Merkle proof weighted by clip duration and quality score.

---

## Backend interface

The NestJS backend builds transactions, submits them to Stellar and indexes contract events. The backend must use the exact entrypoint names and argument types declared by each deployed contract.

Contract events are indexed into PostgreSQL so the API can show:

- Campaign and bounty payment status
- Consent and revocation status
- Dataset release versions
- Licence payments and royalty claims

The backend must never infer a contract state from a missing read result. Contract errors must remain distinguishable and be mapped to explicit API errors.

---

## On-chain and off-chain boundaries

### On-chain

- Clip and consent hashes
- Consent version and permitted scopes
- Contributor wallet addresses
- Campaign identifiers and budget state
- Bounty payment records
- Release Merkle roots and licence terms hashes
- Licence payment records and royalty claims

### Off-chain

- Audio files, encrypted at rest
- Contributor names and contact details
- Consent text and translations
- Speaker profiles and task submissions
- Coverage targets and scarcity calculations
- Dataset manifests and clip metadata
- Quality checks and reviewer decisions

Once a buyer has downloaded a release, VoxBaobab cannot technically delete it from the buyer's systems. Revocation is enforced through licence terms, audit logs and exclusion from future releases.

---

## Tech stack

| Layer | Choice |
|---|---|
| Contracts | Rust, Soroban SDK |
| Network | Stellar Testnet |
| Wallet signing | Freighter or a starter wallet |
| Backend integration | Stellar SDK, Soroban RPC, Horizon |
| Testing | Rust unit tests, property tests and Testnet integration tests |
| Tooling | Cargo, Stellar CLI, GitHub Actions |

---

## Getting started

### Prerequisites

- Rust and Cargo
- The Stellar CLI
- A Stellar Testnet account and identity
- Testnet XLM for deployment fees

### Build

```bash
cd contracts
cargo build
```

### Deploy a contract

```bash
cd contracts/bounty-pool
stellar contract build
stellar contract deploy \
  --wasm target/wasm32v1-none/release/bounty_pool.wasm \
  --source <your-identity> \
  --network testnet
```

Repeat for each contract and add the deployed contract IDs to the backend environment.

### Run

The contract workspace does not run as a long-lived local service. Build and deploy each contract to Stellar Testnet, then use the backend API and indexer to interact with it.

---

## Environment variables

The contract workspace itself uses a Stellar identity and network selection through the Stellar CLI. The backend binds deployed contracts through these variables:

```bash
STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
BOUNTY_POOL_CONTRACT_ID=
CONSENT_REGISTRY_CONTRACT_ID=
RELEASE_REGISTRY_CONTRACT_ID=
ROYALTY_SPLITTER_CONTRACT_ID=
RATE_SIGNER_SECRET=         # never commit
```

Never commit real keys. Use Testnet funds and test data only.

---

## Testing

```bash
cd contracts
cargo test
cargo fmt --check
cargo clippy -- -D warnings
```

Every contract must be tested on Testnet, fuzzed and independently audited before any mainnet use. Tests should cover:

- Happy paths and terminal states
- Unauthorized callers
- Invalid amounts and arithmetic overflow
- Revocation and consent status
- Merkle proof validation
- Campaign budget limits and refunds
- Event emission and backend ABI compatibility

---

## Security

- **Keys:** never commit secret keys or expose signer secrets to the frontend.
- **Authorization:** every privileged entrypoint must verify the caller.
- **Payments:** funds are only paid from escrowed campaign budgets.
- **Arithmetic:** use checked arithmetic for amounts and totals.
- **Revocation:** a contributor can revoke only their own clip consent.
- **Audit:** unit tests, property tests, Testnet integration tests and an independent audit are required before mainnet.
- **Data:** no audio, names, contact details or consent text go on-chain.

The contracts are experimental software on a test network, provided as is without warranty.

---

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/my-contract-change`
2. Follow Rust formatting and add tests for new behaviour.
3. Keep contract entrypoints, events and backend ABI mappings in sync.
4. Use clear commit messages and open a pull request describing what changed and why.

Good areas to help include contract tests, authorization audits, property tests, Merkle proofs, arithmetic safety and documentation. Please report security and privacy issues privately to the maintainers.

---

## License

MIT, see [LICENSE](../LICENSE). Datasets published through the platform are licensed under the terms set by each release.
