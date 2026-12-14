import React from 'react';

interface MovementManifestoSectionProps {
  onOpenThesis: () => void;
}

const ARCHITECTURE_SHIFT_ROWS = [
  {
    dimension: 'Information & coordination',
    oldPyramid: 'Layers of middle managers and $900k/yr per-seat enterprise software passing updates up a chain',
    openEdge: 'Live open-source state database and local AI holding business rules on a $4,800 office computer'
  },
  {
    dimension: 'Where people spend their time',
    oldPyramid: 'Relaying reports, reconciling spreadsheets, and waiting on department approvals',
    openEdge: 'At the edge: builders and owners using human judgment, craft, and local customer trust'
  },
  {
    dimension: 'Who controls the intelligence',
    oldPyramid: 'Metered cloud APIs with monthly token tolls and remote shutoff switches',
    openEdge: 'Open-weight AI models running on your own hardware for $0/mo with zero outside permission'
  },
  {
    dimension: 'Minimum team to run physical work',
    oldPyramid: 'National conglomerate protected by dealer part-locks and proprietary portals',
    openEdge: '4 to 5 local people combining off-the-shelf sensors, free routing code, and expired 20-year patents'
  }
];

export const MovementManifestoSection: React.FC<MovementManifestoSectionProps> = ({
  onOpenThesis
}) => {
  return (
    <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6 sm:p-7">
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.05fr_1.15fr]">
        <div>
          <h2 className="text-[23px] text-balance sm:text-[27px]">
            A company is an old routing technology. Open intelligence moves power to the edge.
          </h2>

          <p className="mt-3.5 text-[15px] leading-[1.58] text-[var(--ink-body)]">
            In his November 2026 Harvard Business Review interview (&ldquo;Building a Company Around Intelligence&rdquo;), Jack Dorsey pointed out that &ldquo;a company itself is a technology.&rdquo; Since Rome and the railroads, corporate org charts and middle management existed as a manual information-routing system—passing context, tasks, and accountability up and down a pyramid because everyone could not stand in one room.
          </p>

          <p className="mt-3 text-[15px] leading-[1.58] text-[var(--ink-body)]">
            Replace that manual routing pyramid with a shared core intelligence system that holds the records, rules, and workflows directly, and the middle layers lose their job. As Dorsey put it, humans move to <strong className="font-semibold text-[var(--ink-primary)]">the edge</strong>—where the work meets customers, ethics, and physical craft. When AI makes writing software cheap, <strong className="font-semibold text-[var(--ink-primary)]">human judgment</strong> becomes the scarce resource.
          </p>

          <p className="mt-3 text-[15px] leading-[1.58] text-[var(--ink-body)]">
            OpenSourceAnything takes that shift beyond any single corporation. Once the core intelligence system is open source and runs on a computer under your own desk, local communities no longer need a $100 billion corporate pyramid sitting in the middle at all.
          </p>

          <div className="mt-5">
            <button
              type="button"
              onClick={onOpenThesis}
              className="min-h-11 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-4 text-[13.5px] font-medium text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
            >
              Read the full movement brief
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-[12px] border border-[var(--line-divider)] subtle-band">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--line-divider)] text-[12px]">
                <th className="px-4 py-3 font-medium text-[var(--ink-muted)]">Part of a company</th>
                <th className="px-4 py-3 font-semibold text-[var(--rose-deep)]">Old corporate pyramid</th>
                <th className="px-4 py-3 font-semibold text-[var(--blue-deep)]">Open intelligence at the edge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-divider)] bg-[var(--bg-surface)]">
              {ARCHITECTURE_SHIFT_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <th
                    scope="row"
                    className="px-4 py-3.5 font-semibold text-[var(--ink-primary)]"
                  >
                    {row.dimension}
                  </th>
                  <td className="px-4 py-3.5 leading-[1.48] text-[var(--ink-body)]">
                    {row.oldPyramid}
                  </td>
                  <td className="px-4 py-3.5 leading-[1.48] text-[var(--ink-primary)]">
                    {row.openEdge}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
