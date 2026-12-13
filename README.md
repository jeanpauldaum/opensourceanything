# OpenSourceAnything (`osa`) — There Is No More Moat

The S&P 500 Open Architecture & Automation Atlas + Distributed Two-Room Clean-Room Compute Network.

## Quick Start

```bash
npm install
npm run build
npm start            # Starts coordinator API + SSE + web UI on http://localhost:8787
```

Or run Vite dev mode alongside the coordinator:

```bash
npm run dev:coordinator   # http://localhost:8787
npm run dev:web           # http://localhost:5173
```

## Contribute Compute (`osa` CLI)

```bash
# View live clean-room network status
npm run osa -- status

# Inspect open Room A (SEC EDGAR/USPTO) & Room B (Vendor-Blind) tasks
npm run osa -- queue

# Contribute compute (auto-detects local Ollama / llama.cpp / vLLM / LM Studio, or runs local clean-room verifier)
npm run osa -- contribute --ticker WMT --accept-dco --handle @local-rtx4090
```
