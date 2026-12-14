import React from 'react';

interface ThesisReportViewProps {
  totalMarketCapT: number;
  totalAnnualRentT: number;
  avgOpenPct: number;
  unlockedPieces: number;
  totalPieces: number;
}

export const ThesisReportView: React.FC<ThesisReportViewProps> = ({
  totalMarketCapT,
  totalAnnualRentT,
  avgOpenPct,
  unlockedPieces,
  totalPieces
}) => {
  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <header className="rounded-[20px] border border-[var(--line-divider)] atmosphere-band p-6 sm:p-8">
        <h1 className="text-3xl text-balance sm:text-[42px]">
          Collapse the pyramid. Run the core. Own the edge.
        </h1>
        <p className="mt-4 text-[17px] leading-[1.55] text-[var(--ink-body)]">
          A giant corporation is not a monument. It is an obsolete information-routing machine built for a century when human beings could not all stand in one room. Free open-source AI running on a computer under your own desk replaces that entire middle pyramid—turning the S&amp;P 500 into a public completion game toward 100% open.
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--line-divider)] pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-[13px] text-[var(--ink-muted)]">S&amp;P 500 progress to 100%</dt>
            <dd className="mt-1 text-[26px] font-semibold tabular-nums text-[var(--blue-deep)]">
              {avgOpenPct}% open
            </dd>
            <dd className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
              {unlockedPieces.toLocaleString()} of {totalPieces.toLocaleString()} pieces unlocked
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[var(--ink-muted)]">Public companies ranked</dt>
            <dd className="mt-1 text-[26px] font-semibold tabular-nums text-[var(--ink-primary)]">
              ${totalMarketCapT}T
            </dd>
            <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">
              500 U.S. public companies across 11 sectors
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-[var(--ink-muted)]">Est. yearly software &amp; middleman fees</dt>
            <dd className="mt-1 text-[26px] font-semibold tabular-nums text-[var(--rose-deep)]">
              ${totalAnnualRentT}T / yr
            </dd>
            <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">
              Modeled from public SEC profit margins
            </dd>
          </div>
        </dl>
      </header>

      <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5 text-[15.5px] leading-[1.6] text-[var(--ink-body)]">
        <h2 className="text-[22px] text-[var(--ink-primary)]">
          1. Software complexity used to lock out small businesses
        </h2>
        <p>
          For forty years, running a customer database, calculating paycheck tax withholdings from IRS tables, scoring bond risk from public financial statements, or routing refrigerated delivery trucks required huge engineering budgets. Independent clinics, family farms, machine shops, and local cooperatives had little choice except to pay high monthly seat fees and dealer lock-in charges.
        </p>
        <p>
          Today, over 42% of the workflows across the S&amp;P 500 are already automated by free MIT or Apache-2.0 open-source tools—including PostgreSQL databases, Linux servers, OpenStreetMap routing, and ROS2 robotics—with top software incumbents already sitting at 62% to 67% open. What remains is a finite checklist of small, brand-free software modules, expired patent build guides, and local shop equipment quotes that anyone can help finish.
        </p>

        <h2 className="pt-2 text-[22px] text-[var(--ink-primary)]">
          2. A corporation is an ancient routing machine: from pyramid to the edge
        </h2>
        <p>
          Since Roman legions and nineteenth-century railroads, corporate org charts, departments, and layers of middle management existed for one reason: human bandwidth was limited. Companies built tall pyramids of managers—and bought $900,000-a-year enterprise software licenses modeled after those pyramids—just to pass facts up a chain and orders back down.
        </p>
        <p>
          Put a live open-source intelligence core in the center—a shared database, business rules, and local AI running on a $4,800 office computer—and the middle routing pyramid loses its reason to exist. People move out to the edge: builders, directly responsible owners, and craft coaches sitting where the work touches steel, soil, patients, kitchens, and community trust. When AI makes generating software cheap, human judgment at the edge becomes the scarce resource.
        </p>
        <p>
          Once that core intelligence system belongs to the public commons and runs on your own hardware, local communities no longer need a $100 billion corporation sitting in the middle at all. Five people at the edge get the full operational nervous system of an S&amp;P 500 headquarters, paired with skin in the game that no distant bureaucracy can ever automate.
        </p>

        <h2 className="pt-2 text-[22px] text-[var(--ink-primary)]">
          3. Why running AI on your own computer matters
        </h2>
        <p>
          If capable AI models are only allowed behind three or four metered cloud services, monthly software rent never goes away. It simply moves from old software subscriptions to per-message cloud bills with remote shutoff switches. When open-weight AI models run directly on a home desktop, a farm workshop computer, or a small office server, there is no monthly toll and nobody can turn your tools off remotely.
        </p>

        <h2 className="pt-2 text-[22px] text-[var(--ink-primary)]">
          4. Physical businesses and expired 20-year patents
        </h2>
        <p>
          Physical industries are opening up too. Under U.S. patent law, utility patents expire into the public domain after twenty years, free for anyone to manufacture and improve. Foundational 1990s patents on GPS tractor steering and multi-zone cold-warehouse staging have already expired. Combining those public-domain mechanical designs with off-the-shelf sensors and free routing software lets a four- or five-person local team run services that once required a national conglomerate.
        </p>
      </section>

      <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h2 className="text-[22px] text-[var(--ink-primary)]">
          Four concrete ways anyone pushes a company toward 100%
        </h2>
        <ol className="mt-4 space-y-3.5 text-[14.5px] leading-[1.55] text-[var(--ink-body)]">
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              1. Match an existing free tool (no coding required):
            </strong>{' '}
            Link and verify an MIT or Apache-2.0 open-source project that already replaces a paid corporate feature.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              2. Ship one brand-free code module:
            </strong>{' '}
            Use our clean-room starter prompt with your favorite coding agent to write and test one missing workflow module with zero company names or trademarks.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              3. Spot an expired 20-year patent:
            </strong>{' '}
            Confirm expiration dates on older utility patents so county machine shops and builders know which mechanisms belong to the public domain.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              4. Price local shop equipment:
            </strong>{' '}
            Document off-the-shelf servers, sensors, and tools so a four- or five-person local crew can see the exact startup cost.
          </li>
        </ol>
      </section>
    </article>
  );
};
