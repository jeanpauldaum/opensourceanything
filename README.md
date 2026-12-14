# OpenSourceAnything

**Most big companies run on software anyone can now build for free.**

Explore the live atlas at **[opensourceanything.com](https://opensourceanything.com)**.

![OpenSourceAnything — All 500 U.S. public companies broken down into free open-source tools, missing software, and local equipment](docs/images/hero-portal.png)

---

## The Wall Is Gone

For forty years, writing and maintaining business software was expensive enough to act as a wall.

If you ran an independent clinic, a machine shop, a family farm, or a regional food warehouse, you paid monthly rent to a giant corporation. Not because their software performed miracles, and not because they knew your work better than you did. You paid because maintaining a multi-user database, keeping up with IRS tax tables, scoring balance sheets, or writing a GPS steering loop used to take hundreds of full-time programmers.

That wall is gone.

Across the S&P 500—**$54.38 trillion** in market value—public financial filings point to roughly **$2.20 trillion a year** in recurring software fees, dealer lock-in, and middleman markups. When you rank all 500 companies by how much of their work is already automated by free open-source tools today:

- **42.1% of the S&P 500 is already open today** (`3,019` of `6,691` concrete business pieces covered by permissive `PostgreSQL`, `Linux`, `Moov ACH`, `OR-Tools`, `ROS2`, `FreeCAD`, and `AgOpenGPS`).
- **Top software incumbents are already 62%–67% open** (`#1 Trimble` at `67%`, `#2 PTC` at `67%`, `#3 Synopsys` at `66%`, `#10 Microsoft` at `64%`, `#20 Salesforce` at `62%`), leaving just **4 to 5 missing pieces** to push them to **100% open**.
- **Even physical industries open up** once 20-year patents expire into the public domain and pair with off-the-shelf sensors, open robotics, and a four-to-five-person local crew.

OpenSourceAnything (`osa`) turns the S&P 500 into a public completion game toward **100% open**—ranking every company from highest-automated down and breaking the rest into bite-sized pieces anyone can help unlock.

---

## Collapse the Pyramid. Run the Core. Own the Edge.

A corporation is not a sacred institution. It is an ancient routing machine.

For two thousand years—from Roman legions to nineteenth-century railroads to the modern S&P 500—hierarchies existed for one reason: human beings could not all stand in the same room. Companies built tall pyramids of middle managers, status meetings, and $900,000-a-year enterprise software licenses just to pass facts up a chain and orders back down.

Put a live **open-source intelligence core** in the center—a shared state database, public business rules, and open-weight AI running on a **$4,800 box under your own desk**—and the entire middle pyramid loses its job.

What remains is **the edge**: small, sovereign crews of four or five builders, directly responsible owners, and craft coaches sitting where the work actually meets steel, soil, patients, kitchens, and community trust. When AI makes generating software cheap, execution stops being the bottleneck. **Human judgment at the edge**—taste, accountability, and skin in the game—becomes the only scarce resource left.

Once that core intelligence system is open source and runs on your own hardware, a local community doesn't need a $100 billion corporate pyramid sitting in the middle anymore.

![Anatomy of a company — Old corporate pyramid vs. Open intelligence at the edge](docs/images/pyramid-vs-edge.png)

---

## Why Local Open-Source AI Is the Whole Fight

If capable AI is only allowed to live behind three metered cloud APIs, software rent never goes away. You just trade old per-seat subscriptions for a per-message cloud landlord with a price dial and a remote off-switch.

An open-weight AI model running on a computer under your own desk—or in a farm shop, a co-op office, or a garage workstation—charges **$0 a month**, asks zero permission, sends your records nowhere, and cannot be turned off from California or Washington.

Once you see that top enterprise incumbents are already **60%+ replaced by free tools**—and that the remaining pieces can be built by one person in an afternoon using a local coding agent—every lobbying push to license, restrict, or scare people away from local open-source AI stops being a mystery. Local AI doesn't break the economy. It hands the tools back to the people doing the actual work.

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

## Push a Company Closer to 100% Open

You don't need a cluster or abstract compute-hour math to play. Every company's remaining gap to `100%` breaks down into **four concrete pieces** anyone can pick up on **[opensourceanything.com](https://opensourceanything.com/#race-to-100)** or via pull request:

1. **Match an existing free tool *(~10 mins, no coding)*:** Link and verify an MIT or Apache-2.0 open-source repo that already replaces one of a company's paid features.
2. **Ship one brand-free code module *(~35 mins with your AI coding agent)*:** Copy a quest's clean-room starter prompt into Claude Code, Cursor, Codex, Antigravity, or local Ollama and submit a standalone module with passing tests.
3. **Unlock an expired 20-year patent *(~15 mins on Google Patents)*:** Verify expiration on a pre-2006 utility patent so local shops know which mechanisms belong unconditionally to the public domain.
4. **Price local shop gear *(~20 mins)*:** Price out the off-the-shelf server, sensors, or tools a 4-to-5-person local crew needs to run that work in their county.

### Run Locally or Use the `osa` Verification CLI

```bash
git clone https://github.com/jeanpauldaum/opensourceanything.git
cd opensourceanything
npm install
npm run build

# Start the local ledger coordinator + web interface on http://localhost:8787
npm start
```

Optional terminal worker for automated SEC `10-K` and clean-room verification checks:

```bash
npm run osa -- status
npm run osa -- queue
npm run osa -- contribute --ticker WMT --accept-dco --handle @edge-builder
```

Everything in [`ledger/`](ledger/) is plain, readable JSON in Git. Pick a company on the leaderboard, claim a missing piece, and open a pull request to push its bar toward `100%`.

---

## Inside the Repository

- **[`ledger/index/sp500.json`](ledger/index/sp500.json)** — All 500 U.S. public companies ranked by `% already open`, with SEC CIKs, profit margins, software-vs-hardware breakdowns, and remaining piece counts to `100%`.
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
