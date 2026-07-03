# Vitmus — Decentralized Truth Verification and Claim Consensus

Vitmus turns public announcements ("Our mainnet is live", "We passed an audit", "We raised $5M")
into transparent, evidence-backed credibility assessments using **GenLayer Intelligent Contracts**
and decentralized AI consensus. Rather than deciding absolute truth, Vitmus records the most
defensible consensus based on publicly available evidence.

## Architecture

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + shadcn-style UI, deployed on Vercel.
- **Contract**: A single GenLayer Intelligent Contract ([contracts/vitmus.py](contracts/vitmus.py)) — the canonical source of truth. No backend, no database, no file uploads.
- **Wallet**: Injected wallet connection (MetaMask, Rainbow, Zerion, WalletConnect-compatible). The wallet address is the user's identity.
- **Network**: GenLayer **StudioNet** (GEN token), accessed via `genlayer-js`.
- **Evidence**: Public URLs only; the contract stores structured references plus client-side SHA-256 hashes.

## Workflow

1. **Create Verification Case** (`create_claim`) — title, organization, category, announcement, description, claimed date, evidence summary.
2. **Submit Evidence** (`submit_evidence`) — public URLs (websites, explorers, audits, GitHub, Dune, docs, social, news, APIs) with type, source, notes, and hash.
3. **Request AI Verification** (`request_verification`) — validators evaluate authenticity, source credibility, consistency, contradictions, and missing evidence.
4. **Non-Deterministic Evaluation** — each validator's LLM may reach a different conclusion.
5. **Consensus Formation** — GenLayer's comparative equivalence principle produces the canonical verification record: status, credibility score, evidence strength, source reliability, contradiction level, confidence, reasoning, supporting/missing evidence, and recommendations. Every round is kept as consensus history.

## Local development

```powershell
npm install
copy .env.local.example .env.local   # then fill in the contract address
npm run dev
```

Open http://localhost:3000.

## Deploying the Intelligent Contract

1. Open [GenLayer Studio](https://studio.genlayer.com) and connect to **StudioNet**.
2. Create a new contract and paste the contents of `contracts/vitmus.py`.
3. Deploy (no constructor arguments) and copy the deployed contract address.
4. Put the address in `.env.local` as `NEXT_PUBLIC_VITMUS_CONTRACT_ADDRESS`.

Alternatively, with the GenLayer CLI:

```powershell
npm install -g genlayer
genlayer init
genlayer deploy --contract contracts/vitmus.py --rpc https://studio.genlayer.com/api
```

## Deploying the frontend to Vercel

```powershell
npm install -g vercel
vercel
```

Set the environment variables `NEXT_PUBLIC_VITMUS_CONTRACT_ADDRESS` and
`NEXT_PUBLIC_GENLAYER_EXPLORER_URL` in the Vercel project settings, then `vercel --prod`.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/submit` | Claim submission (Step 1) |
| `/explorer` | Public claim explorer with search + status filter |
| `/claims/[id]` | Claim detail: evidence registry, evidence submission, AI verification, consensus viewer, consensus history |
| `/evidence` | Global public evidence registry |
| `/dashboard` | Verification dashboard + transparency analytics + your cases |
| `/settings` | Wallet, network, contract address, privacy |

## Design system — "Verification Noir"

Brand palette: `#49225B` (background), `#6E3482` (primary actions), `#A56ABD` (credibility
indicators), `#E7DBEF` (secondary surfaces), `#F5EBFA` (content panels). Display font:
Shantell Sans; body: Comic Neue (Google-hosted stand-ins for the Comic / Sports World brief).
