# OpenSourceAnything

**Most big companies run on software anyone can now build for free.**

Explore the live atlas at **[opensourceanything.com](https://opensourceanything.com)**.

![OpenSourceAnything — All 500 U.S. public companies broken down into free open-source tools, missing software, and local equipment](docs/images/hero-portal.png)

---

## The Wall Is Gone

For forty years, writing and maintaining business software was expensive enough to act as a wall.

If you ran an independent clinic, a machine shop, a family farm, or a regional food warehouse, you paid monthly rent to a giant corporation. Not because their software performed miracles, and not because they knew your work better than you did. You paid because maintaining a multi-user database, keeping up with IRS tax tables, scoring balance sheets, or writing a GPS steering loop used to take hundreds of full-time programmers.

That wall is gone.

Across the S&P 500—**$54.38 trillion** in market value—public financial filings point to roughly **$2.20 trillion a year** in recurring software fees, dealer lock-in, and middleman markups. When you open the hood on what those systems actually do:

- **Roughly half already exists** as free MIT and Apache-2.0 software anyone can download today (`PostgreSQL`, `Linux`, `Moov ACH`, `OR-Tools`, `ROS2`, `FreeCAD`, `AgOpenGPS`).
- **The missing glue software** across all 500 companies takes roughly **~$101,000 of household electricity** (at `$0.16/kWh`) for home computers running open-source AI models to specify, write, and test.
- **Even physical industries open up** once 20-year patents expire into the public domain and pair with off-the-shelf sensors, open robotics, and a small local crew.

OpenSourceAnything (`osa`) is an open public ledger—and a volunteer home-computer network—mapping every company in the S&P 500 into free software building blocks and small-team hardware plans.

---

## A Company Is Just an Old Routing Technology

In his November 2026 *Harvard Business Review* interview (*"Building a Company Around Intelligence"*), Jack Dorsey named what corporate org charts have actually been since Rome and the railroads:

> *"A company itself is a technology. The way we organize, the way we build into departments, how we meet..."*

For centuries, corporate hierarchy was a manual information-routing protocol. Companies needed layers of middle managers—and bloated enterprise software built to mirror those layers—to pass context, tasks, and accountability up and down a pyramid because everyone couldn't stand in the same room.

Replace that manual routing pyramid with a live **core intelligence system**—a shared operational model that holds the records, rules, workflows, and state of the business directly—and the middle layers lose their reason to exist. As Dorsey put it: *"You have this core central intelligence within the company that represents everything that we're doing, and around the edge you have the humans."* When AI makes building software cheap, execution stops being the bottleneck. **Human judgment at the edge**—taste, local trust, accountability, and deciding what is actually worth building and standing behind—becomes the scarce resource.

Inside a giant firm, moving from hierarchy to intelligence lets one company run with a fraction of its old headcount. **OpenSourceAnything takes that insight to its logical conclusion across the entire S&P 500:**

If a corporation is an information-routing machine wrapped around a core intelligence system, **what happens when that core intelligence system is open source and runs on a $4,800 computer in your own shop?**

You don't need the $100 billion corporation in the middle anymore. Four mechanics in a county tractor shop, five people running an 80-restaurant cold-storage depot, or three doctors in an independent clinic *are* the edge. They get the same live operational nervous system as a Fortune 500 headquarters—paired with the local judgment and skin in the game that no distant bureaucracy can ever automate.

---

## Why Local Open-Source AI Is the Whole Fight

If capable AI is only allowed to live behind three metered cloud APIs, software rent never goes away. You just trade old per-seat subscriptions for a per-message cloud landlord with a price dial and a remote off-switch.

An open-weight AI model running on a computer under your own desk—or in a farm shop, a co-op office, or a garage workstation—charges **$0 a month**, asks zero permission, sends your records nowhere, and cannot be turned off from California or Washington.

Once you put **$2.20 trillion a year** of corporate software and middleman markups next to **$101,000 of home electricity** on a single screen, every lobbying push to license, restrict, or scare people away from local open-source AI stops being a mystery. Local AI doesn't break the economy. It hands the tools back to the people doing the actual work.

---

## It's Not Just Screen Software. It's Physical Work Too.

Every utility patent in the United States expires after twenty years. When it expires, it belongs to the public—permanently, unconditionally, and without royalties.

Foundational 1990s patents on centimeter-accurate GPS tractor steering (`US6128574A`) and multi-temperature warehouse flow staging (`US6349880B1`) are already in the public domain. Combine expired mechanical designs with commodity sensors and free software, and businesses that used to require a national conglomerate drop down to a four- or five-person local team:

![Deere & Company blueprint — free software breakdown, expired patents, and 4-person county retrofit shop cost](docs/images/deere-blueprint.png)

### Five Complete Blueprints Live Today

Out of all 500 companies in [`ledger/index/sp500.json`](ledger/index/sp500.json) (5 hand-audited blueprints + 495 sector models from public SEC filings), start with these five end-to-end teardowns:

| Company | What Locks Customers In Today | The Open Local Blueprint |
| :--- | :--- | :--- |
| **[Salesforce (`CRM`)](https://opensourceanything.com/#/company/CRM)** | Per-seat enterprise CRM contracts ($900k+/yr at mid-market scale) around relational tables and workflow triggers. | **91% open or buildable.** PostgreSQL + open state-machine module running on a **$4,800** office server. |
| **[ADP (`ADP`)](https://opensourceanything.com/#/company/ADP)** | Per-employee paycheck tolls around statutory tax brackets that are already public federal and state law. | **88% open or buildable.** Public IRS Publication 15-T math + `Moov ACH` direct bank batch files. |
| **[Moody's (`MCO`)](https://opensourceanything.com/#/company/MCO)** | Gated credit feeds and terminals built atop financial statements companies already file publicly with the SEC. | **83% open or buildable.** Direct SEC EDGAR `XBRL` ingestion + transparent open risk-scoring code. |
| **[Sysco (`SYY`)](https://opensourceanything.com/#/company/SYY)** | National cold-chain warehouse scale, route density, and proprietary ordering portals across local restaurants. | **5-person, 80-restaurant regional depot for $221,000** using `OR-Tools` truck routing and open freezer telemetry (~6-month payback). |
| **[John Deere (`DE`)](https://opensourceanything.com/#/company/DE)** | Cryptographic part-pairing locks and $15k+ software unlock fees over standard `ISO 11783` tractor buses. | **4-person county retrofit shop for $138,350** upfitting older mechanical tractors for $2,250 each on expired GPS steering patents. |

---

## Built to Be Unsueable

We aren't here to pirate private code, leak trade secrets, or burn things down. We build replacements the clean-room way—strictly from public law, public filings, and expired patents—enforced in code before a single commit lands in [`ledger/`](ledger/):

1. **Public facts stay separate from brand-free code.** Company pages analyze public SEC Form 10-K reports using plain legal names and stock tickers for economic comparison. Every software module and parts list in [`ledger/primitives/`](ledger/primitives/) is **100% brand-free**—an automated scanner rejects any submission containing a company name, stock ticker, or private URL.
2. **Public government and open-standards sources only.** Worker nodes only read allowlisted public domains (`sec.gov`, USPTO, IRS, FDA, BLS, ISO, ROS2). Never private SaaS logins, never scraped help centers, never clickwrap Terms of Service.
3. **Expired patents in; active patents off-limits.** Patents older than 20 years unlock open hardware bills of materials. Active unexpired patents are explicitly quarantined with their future expiration dates so builders route around them cleanly.
4. **Two independent computers verify every piece.** Every volunteer signs contributions with a local `Ed25519` key under the Developer Certificate of Origin (`DCO`). A second volunteer on an independent internet connection re-runs the deterministic tests before an item upgrades to verified in Git.

Run the clean-room firewall test suite yourself anytime:

```bash
npm run test:cleanroom
```

---

## Put Your Idle Computer to Work

You don't need a data center to help. If you have a Mac with Apple Silicon, a Linux box, or a PC with a gaming GPU running [Ollama](https://ollama.com/), `llama.cpp`, `vLLM`, or LM Studio, your computer can audit public SEC 10-K filings and verify brand-free open modules while you sleep.

```bash
git clone https://github.com/jeanpauldaum/opensourceanything.git
cd opensourceanything
npm install
npm run build

# Start the local ledger coordinator + web interface on http://localhost:8787
npm start
```

In a second terminal, run the `osa` worker CLI:

```bash
# Check live verification progress and donated home computer hours
npm run osa -- status

# See which S&P 500 filings and brand-free modules need a first or second check
npm run osa -- queue

# Donate a verification run from your machine (auto-detects local Ollama / llama.cpp / vLLM)
npm run osa -- contribute --ticker WMT --accept-dco --handle @home-builder
```

Don't want to run the coordinator? Everything in [`ledger/`](ledger/) is plain, readable JSON in Git. Fork the repo, audit a company's `10-K` by hand, add an expired patent or regional equipment bill of materials, and open a pull request.

---

## Inside the Repository

- **[`ledger/index/sp500.json`](ledger/index/sp500.json)** — All 500 U.S. public companies with SEC CIKs, profit margins, software-vs-physical breakdowns, and home electricity estimates.
- **[`ledger/companies/`](ledger/companies/)** — Deep blueprints (`CRM`, `ADP`, `MCO`, `SYY`, `DE`, `WMT`) including existing open-source repos, patent locks/expirations, small-team startup costs, and physical supply-chain parts lists.
- **[`ledger/primitives/`](ledger/primitives/)** — Brand-free MIT and Apache-2.0 software modules and hardware schemas with deterministic accuracy tests.
- **[`ledger/attestations/`](ledger/attestations/)** — Signed volunteer verification records.
- **[`packages/shared/`](packages/shared/)** — Clean-room URL allowlist, brand/ticker sanitizer, patent expiration checks, home GPU electricity math, and `Ed25519` DCO signing.
- **[`packages/osa-cli/`](packages/osa-cli/)** — The `osa` terminal worker for donating local open-weight compute.
- **[`apps/coordinator/`](apps/coordinator/)** — Local `node:sqlite` + Server-Sent Events task coordinator.
- **[`apps/web/`](apps/web/)** — The light-first web interface powering [opensourceanything.com](https://opensourceanything.com).

---

## License

Code, ledger tooling, and clean-room building blocks are released under the **[MIT License](LICENSE)** (with hardware/robotics interface schemas dual-compatible with **Apache-2.0**). No subscriptions, no gated tiers, no permission required.
