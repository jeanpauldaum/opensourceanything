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
      <header className="rounded-[20px] border border-[var(--line-divider)] atmosphere-band p-6 sm:p-8">
        <h1 className="text-3xl text-balance sm:text-[42px]">
          Why open-source AI on home computers changes the economy
        </h1>
        <p className="mt-4 text-[17px] leading-[1.55] text-[var(--ink-body)]">
          For decades, large companies could charge steep yearly fees simply because writing and maintaining business software took thousands of full-time programmers. Free AI models running on everyday home computers remove that barrier—and explain why incumbents lobby so hard to restrict local open-source AI.
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--line-divider)] pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-[13px] text-[var(--ink-muted)]">Public companies mapped</dt>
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
          <div>
            <dt className="text-[13px] text-[var(--ink-muted)]">Home electricity to write missing code</dt>
            <dd className="mt-1 text-[26px] font-semibold tabular-nums text-[var(--blue-deep)]">
              ${totalElectricityUsd.toLocaleString()}
            </dd>
            <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">
              {totalGpuHours.toLocaleString()} computer-hours at $0.16 per kWh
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
          Today, roughly half of a typical corporate software stack already exists as free MIT or Apache-2.0 open-source tools, including PostgreSQL databases, Linux servers, OpenStreetMap routing, and ROS2 robotics. Using local AI models on ordinary home computers, volunteers can write and test the missing glue software for an entire industry for a few hundred dollars of household electricity.
        </p>

        <h2 className="pt-2 text-[22px] text-[var(--ink-primary)]">
          2. From corporate hierarchy to open intelligence at the edge
        </h2>
        <p>
          In his November 2026 Harvard Business Review interview (&ldquo;Building a Company Around Intelligence&rdquo;), Jack Dorsey observed that &ldquo;a company itself is a technology.&rdquo; Since Rome and the railroads, departments and layers of middle management existed as a manual information-routing system—passing status updates, rules, and accountability up and down a pyramid because human bandwidth could not put everyone in the same room.
        </p>
        <p>
          Once a live central intelligence system and shared operational model hold the records, workflows, and context directly, that middle routing pyramid becomes obsolete. Humans move out to the edge—acting as builders, directly responsible owners, and craft coaches where the work meets customers, ethics, and physical craft. Because AI makes generating software cheap, human judgment at the edge becomes the true scarce resource.
        </p>
        <p>
          OpenSourceAnything takes that structural shift beyond any single corporation: when the core intelligence layer and business software are open source and run on local hardware, communities no longer need a $100 billion corporate middleman at all. Five people at the edge in a regional food depot, county repair shop, or independent clinic get the full operational nervous system of an S&amp;P 500 incumbent, paired with local judgment and direct accountability.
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
          How this project stays 100% legal and open
        </h2>
        <ol className="mt-4 space-y-3.5 text-[14.5px] leading-[1.55] text-[var(--ink-body)]">
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              1. Public financial facts stay separate from brand-free code:
            </strong>{' '}
            Company pages discuss public SEC reports using factual names and tickers, while every software module and parts list is completely brand-free.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              2. Public government and open-standards sources only:
            </strong>{' '}
            Volunteer computers only read public files from the SEC, IRS, U.S. Patent Office, and open standards bodies, never private logins or customer agreements.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              3. Expired patents are used; active patents are marked off-limits:
            </strong>{' '}
            We only build hardware plans around patents older than twenty years, and clearly flag active patents with their future expiration dates.
          </li>
          <li>
            <strong className="font-semibold text-[var(--ink-primary)]">
              4. Two independent computers verify every contribution:
            </strong>{' '}
            Every specification is checked by two separate volunteers on independent internet connections before it is saved to the public Git repository.
          </li>
        </ol>
      </section>
    </article>
  );
};
