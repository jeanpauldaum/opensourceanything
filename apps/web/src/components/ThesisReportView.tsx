import React from 'react';

interface ThesisReportViewProps {
  totalMarketCapT: number;
  totalAnnualRentT: number;
  totalGpuHours: number;
}

export const ThesisReportView: React.FC<ThesisReportViewProps> = ({
  totalMarketCapT,
  totalAnnualRentT,
  totalGpuHours
}) => {
  const totalElectricityUsd = Math.round(((totalGpuHours * 350) / 1000) * 0.16);

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <header className="border-b border-[var(--line-soft)] pb-7">
        <div className="ox-label text-[var(--ink-muted)]">
          INSTITUTIONAL RESEARCH BRIEF // OPEN ECONOMIC INFRASTRUCTURE
        </div>
        <h1 className="mt-2 q-head-hero text-3xl text-balance text-[var(--ink-primary)] sm:text-[44px]">
          From Complexity Moats to Deployable Open Solutions
        </h1>
        <p
          style={{ fontFamily: 'var(--font-serif)' }}
          className="mt-3 text-[21px] leading-[1.4] italic text-[var(--ink-secondary)]"
        >
          Why local open-weight intelligence turns $2.20 trillion per year of corporate gatekeeping rent into zero-marginal-cost public infrastructure—and how our clean-room protocol builds it legally.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-4">
          <div className="ox-label text-[var(--ink-muted)]">S&amp;P 500 AUDITED</div>
          <div className="mt-1 q-head text-[26px] tabular-nums text-[var(--ink-primary)]">${totalMarketCapT}T</div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">500 SEC registrants across 11 sectors</div>
        </div>
        <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-4">
          <div className="ox-label text-[var(--ink-muted)]">REPLACEABLE MARGIN POOL</div>
          <div className="mt-1 q-head text-[26px] tabular-nums text-[var(--ink-primary)]">
            ${totalAnnualRentT}T / yr
          </div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Recurring software, compliance &amp; dealer tolls
          </div>
        </div>
        <div className="rounded-[10px] border border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] p-4">
          <div className="ox-label text-[var(--accent-green)]">CLEAN-ROOM HOME POWER</div>
          <div className="mt-1 q-head text-[26px] tabular-nums text-[var(--accent-green)]">
            ${totalElectricityUsd.toLocaleString()}
          </div>
          <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {totalGpuHours.toLocaleString()} consumer GPU hours @ $0.16/kWh
          </div>
        </div>
      </div>

      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-6 space-y-4 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
        <h2 className="q-head text-[22px] text-[var(--ink-primary)]">
          1. The Constructive Solution Thesis: Abundance Over Incumbent Lock-In
        </h2>
        <p className="text-pretty">
          For four decades, enterprise valuations assumed that maintaining multi-tenant databases, statutory tax engines (such as IRS Publication 15-T), public XBRL credit models, or multi-temperature warehouse fleet routing required thousands of full-time developers and nine-figure overhead. Small businesses, independent clinics, family farms, and regional cooperatives had no choice but to pay 25%–75% recurring margins to incumbent gatekeepers.
        </p>
        <p className="text-pretty">
          Open-weight AI models running locally on commodity hardware invert that equation. Roughly half of a typical enterprise software stack <em>already exists</em> in permissive MIT and Apache-2.0 repositories (PostgreSQL, Temporal, Moov ACH, QuantLib, OR-Tools, ROS2). The remaining integration and specification gap across an entire industry vertical now costs a few hundred dollars of household GPU electricity to specify, implement, and deterministically verify.
        </p>

        <h2 className="pt-3 q-head text-[22px] text-[var(--ink-primary)]">
          2. Why Sovereign Local Compute Matters
        </h2>
        <p className="text-pretty">
          If capable AI models can only be accessed through three metered, centralized APIs, software rent does not disappear—it merely shifts from SaaS seat tolls to per-token API landlords. Open-weight models executing on local GPUs—from a home workstation to an agricultural shop’s edge computer—carry zero subscription tax and zero remote kill-switch. Exposing the $2.20T/yr math makes clear why incumbent lobbies push compute licensing thresholds targeted at open-weight local inference.
        </p>

        <h2 className="pt-3 q-head text-[22px] text-[var(--ink-primary)]">
          3. Physical Supply Chains &amp; Minimum Viable Local Scale
        </h2>
        <p className="text-pretty">
          Physical industries are equally transformable without central monopolies. Utility patents expire into the unconditional public domain after twenty years under settled U.S. Supreme Court precedent (<em>TrafFix Devices</em>)—including foundational RTK-GPS tractor guidance (`US6128574A`) and multi-zone cold-storage flow staging (`US6349880B1`). Pairing expired mechanical patents with off-the-shelf industrial hardware, ROS2 navigation, and local AI drops the <strong>Minimum Viable Local Scale</strong> of a cold-chain foodservice depot or county precision-ag shop to a 4- or 5-person regional operation.
        </p>
      </section>

      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-6">
        <div className="flex items-center gap-2">
          <span className="ox-fig-tag">PROTOCOL</span>
          <span className="ox-label text-[var(--accent-green)]">FIVE-FIREWALL CLEAN-ROOM LEGAL ARCHITECTURE</span>
        </div>
        <ul className="mt-4 space-y-2.5 text-[13.5px] leading-[1.5] text-[var(--ink-secondary)]">
          <li>
            <strong className="q-head text-[var(--ink-primary)]">
              1. First-Amendment Macroeconomic Research vs. Vendor-Blind Code:
            </strong>{' '}
            Company pages analyze public SEC filings using plain legal names and tickers only; all code and hardware BOMs live in brand-free MIT / Apache-2.0 primitives.
          </li>
          <li>
            <strong className="q-head text-[var(--ink-primary)]">
              2. Allowlisted Public Government &amp; Standards Origins:
            </strong>{' '}
            Room A workers fetch strictly from `sec.gov`, USPTO, IRS, FDA, BLS, ISO, and ROS2 specifications—never scraping behind SaaS logins or clickwrap Terms of Service.
          </li>
          <li>
            <strong className="q-head text-[var(--ink-primary)]">
              3. Expired-Patent Public Domain Routing:
            </strong>{' '}
            Expired utility patents (&gt;20 years) unlock open hardware BOMs; active unexpired patents are explicitly quarantined with expiration countdowns.
          </li>
          <li>
            <strong className="q-head text-[var(--ink-primary)]">
              4. Signed Ed25519 DCO &amp; 2-Node Subnet Quorum:
            </strong>{' '}
            Canonical Git merges require two independent cryptographic keys across distinct `/24` subnets signed under the Developer Certificate of Origin.
          </li>
        </ul>
      </section>
    </article>
  );
};
