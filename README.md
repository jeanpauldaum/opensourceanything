# OpenSourceAnything.com (`osa`) — There Is No More Moat

**Live Portal:** [https://opensourceanything.com](https://opensourceanything.com)

An interactive macroeconomic and open-engineering X-ray of the S&P 500—decomposing **$54.38T** of corporate market cap and **$2.20T/yr** of complexity rent into:
1. **Existing Permissive Open Source** (PostgreSQL, Temporal, Moov ACH, OpenBB, QuantLib, OR-Tools, ROS2, AgIsoStack++)
2. **Vendor-Blind Clean-Room Primitives** built & verified by distributed consumer GPUs (`ledger/primitives/`)
3. **Physical Supply-Chain Automation DAGs, Expired Utility Patents, & Minimum Viable Local Scale** regional cooperative blueprints

---

## Five-Firewall Clean-Room Architecture

- **Layer A (First-Amendment Macroeconomic Atlas):** Analyzes publicly traded SEC registrants (`ledger/index/sp500.json`, `ledger/companies/`) using plain corporate legal names, tickers, and allowlisted public citations (`sec.gov`, USPTO, IRS, FDA, BLS, ISO). Zero corporate logos or trade dress.
- **Layer B (Vendor-Blind MIT / Apache-2.0 Primitives):** `Room B` builder workers never receive target company names or tickers—only sanitized functional specifications verified for zero trademark/schema leakage (`packages/shared/src/cleanroom.ts`).
- **Patent-Aware Routing:** Practices expired utility patents (>20 yrs, *TrafFix Devices* public domain) while explicitly quarantining active unexpired patents with expiration countdowns.
- **Cryptographic Ed25519 DCO & 2-Node Subnet Quorum:** Every `osa` worker signs a Developer Certificate of Origin attestation (`~/.osa/identity.json`). Solo runs appear immediately as `PROVISIONAL (1/2)`; a second distinct keypair + `/24` subnet upgrades the artifact to `QUORUM_VERIFIED (2/2)` and commits to `ledger/`.

---

## Run Locally (Zero Big-Cloud Lock-In)

```bash
git clone https://github.com/jeanpauldaum/opensourceanything.git
cd opensourceanything
npm install
npm run build
npm start            # Runs Coordinator SQLite/SSE API + Web Portal on http://localhost:8787
```

## Contribute Compute (`osa` CLI)

```bash
# View live clean-room network status
npm run osa -- status

# List open Room A (SEC EDGAR / USPTO) & Room B (Vendor-Blind) tasks
npm run osa -- queue

# Contribute compute (auto-detects local Ollama / llama.cpp / vLLM / LM Studio, or BYO API)
npm run osa -- contribute --ticker WMT --accept-dco --handle @sovereign-gpu
```

## License

Code & clean-room primitives released under **MIT / Apache-2.0**.
