import React, { useState } from 'react';
import { cn } from '../lib/utils';

interface MovementManifestoSectionProps {
  onOpenThesis: () => void;
}

type CompanyOrganId = 'all' | 'memory' | 'time' | 'brain' | 'physical';

interface AnatomyOrgan {
  id: Exclude<CompanyOrganId, 'all'>;
  indexLabel: string;
  partOfCompany: string;
  shortTab: string;
  oldPyramid: string;
  openEdge: string;
}

const COMPANY_ANATOMY: AnatomyOrgan[] = [
  {
    id: 'memory',
    indexLabel: '01',
    partOfCompany: 'Information & coordination',
    shortTab: '1. Information & rules',
    oldPyramid:
      'Layers of VPs, middle managers, and $900k/yr per-seat enterprise software passing status updates up a chain',
    openEdge:
      'One shared open-source state database and rules engine running on a $4,800 local computer everyone queries directly'
  },
  {
    id: 'time',
    indexLabel: '02',
    partOfCompany: 'Where people spend their time',
    shortTab: '2. Human time & craft',
    oldPyramid:
      'Relaying slide decks, reconciling departmental spreadsheets, and waiting weeks on sign-offs',
    openEdge:
      'At the edge: builders, owners, and craft coaches exercising human judgment, taste, and local customer trust'
  },
  {
    id: 'brain',
    indexLabel: '03',
    partOfCompany: 'Who controls the intelligence',
    shortTab: '3. Control of AI',
    oldPyramid:
      'Rented cloud APIs with monthly per-token tolls, closed weights, and a remote corporate shutoff switch',
    openEdge:
      'Open-weight AI models running offline on your own desk or workshop computer for $0/month with zero permission'
  },
  {
    id: 'physical',
    indexLabel: '04',
    partOfCompany: 'Minimum team to run physical work',
    shortTab: '4. Physical team & tools',
    oldPyramid:
      '10,000-person conglomerate protected by dealer part-pairing codes and proprietary ordering portals',
    openEdge:
      '4 to 5 local people pairing off-the-shelf sensors, open robotics, and expired 20-year public-domain patents'
  }
];

export const MovementManifestoSection: React.FC<MovementManifestoSectionProps> = ({
  onOpenThesis
}) => {
  const [activeOrgan, setActiveOrgan] = useState<CompanyOrganId>('all');

  const isHighlighted = (organ: Exclude<CompanyOrganId, 'all'>) =>
    activeOrgan === 'all' || activeOrgan === organ;

  const isFocusedOnly = (organ: Exclude<CompanyOrganId, 'all'>) => activeOrgan === organ;

  return (
    <section
      id="open-edge-creed"
      className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6 sm:p-7"
    >
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--line-divider)] pb-6 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-[24px] text-balance sm:text-[30px]">
            A corporation is an ancient routing machine. Collapse the pyramid. Own the edge.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.58] text-[var(--ink-body)]">
            For two thousand years—from Roman legions to railroads to the modern S&amp;P 500—hierarchies existed for one reason: human beings could not all stand in the same room. Companies built tall pyramids of middle managers, status meetings, and $900,000-a-year seat licenses just to pass facts up a chain and orders back down.
          </p>
          <p className="mt-2.5 text-[15px] leading-[1.58] text-[var(--ink-body)]">
            Put a live open-source intelligence core on a $4,800 box under your own desk, and the middle pyramid evaporates. What remains is <strong className="font-semibold text-[var(--ink-primary)]">the edge</strong>: small, sovereign crews of four or five builders where the work touches steel, soil, patients, and kitchens—and where <strong className="font-semibold text-[var(--ink-primary)]">human judgment</strong> is the only scarce thing left.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenThesis}
            className="min-h-11 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-4 text-[13.5px] font-medium text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
          >
            Read the full Open Edge creed
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div>
            <h3 className="text-[17px] font-semibold text-[var(--ink-primary)]">
              Anatomy of a company: Old corporate pyramid vs. Open intelligence at the edge
            </h3>
            <p className="mt-1 text-[13.5px] text-[var(--ink-body)]">
              This schematic compares four parts of any company—information, human time, AI control, and physical team scale—showing how five layers of corporate tollbooths collapse into one local open core and a four-to-five-person crew at the edge.
            </p>
          </div>

          <div
            role="group"
            aria-label="Highlight a part of a company across both diagrams"
            className="inline-flex shrink-0 flex-wrap gap-1 self-start rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-1 xl:self-auto"
          >
            <button
              type="button"
              aria-pressed={activeOrgan === 'all'}
              onClick={() => setActiveOrgan('all')}
              className={cn(
                'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
                activeOrgan === 'all'
                  ? 'bg-[var(--blue-action)] text-white'
                  : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
              )}
            >
              All 4 parts
            </button>
            {COMPANY_ANATOMY.map((item) => {
              const selected = activeOrgan === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveOrgan(selected ? 'all' : item.id)}
                  className={cn(
                    'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
                    selected
                      ? 'bg-[var(--blue-action)] text-white'
                      : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                  )}
                >
                  {item.shortTab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-[14px] border border-[var(--line-divider)] atmosphere-band p-2 sm:p-3">
          <svg
            viewBox="0 0 1000 416"
            role="img"
            aria-label="Side-by-side architectural schematic comparing the 5-layer Old Corporate Pyramid against the 0-middleman Open Intelligence at the Edge cell"
            className="w-full min-w-[760px] h-auto select-none"
          >
            <rect
              x="10"
              y="10"
              width="462"
              height="396"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--line-divider)"
              strokeWidth="1.25"
            />

            <text
              x="28"
              y="36"
              fill="var(--rose-deep)"
              fontSize="13"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              OLD CORPORATE PYRAMID
            </text>
            <text
              x="28"
              y="53"
              fill="var(--ink-body)"
              fontSize="11.5"
              fontFamily="var(--font-sans)"
            >
              Manual human routing layers + rented software tollbooths
            </text>
            <rect
              x="350"
              y="21"
              width="104"
              height="22"
              rx="6"
              fill="var(--bg-rose-soft)"
            />
            <text
              x="402"
              y="36"
              textAnchor="middle"
              fill="var(--rose-deep)"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              $2.20T/YR TOLL
            </text>

            <polygon
              points="142,74 230,74 252,116 120,116"
              fill="var(--bg-mist)"
              stroke="var(--line-divider)"
              strokeWidth="1.2"
            />
            <text
              x="186"
              y="93"
              textAnchor="middle"
              fill="var(--ink-primary)"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              DISTANT HQ &amp; BOARD
            </text>
            <text
              x="186"
              y="107"
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize="9.5"
              fontFamily="var(--font-sans)"
            >
              Orders travel down
            </text>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('memory') ? 'all' : 'memory')}
              className="cursor-pointer"
              opacity={isHighlighted('memory') ? 1 : 0.34}
            >
              <polygon
                points="115,124 257,124 282,174 90,174"
                fill="var(--bg-rose-soft)"
                stroke={isFocusedOnly('memory') ? 'var(--rose-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('memory') ? '2' : '1.1'}
              />
              <text
                x="186"
                y="145"
                textAnchor="middle"
                fill="var(--rose-deep)"
                fontSize="11"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                01. VP &amp; DEPT SILOS
              </text>
              <text
                x="186"
                y="162"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="10"
                fontFamily="var(--font-sans)"
              >
                $900k/yr per-seat SaaS gates
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('time') ? 'all' : 'time')}
              className="cursor-pointer"
              opacity={isHighlighted('time') ? 1 : 0.34}
            >
              <polygon
                points="85,182 287,182 314,234 58,234"
                fill="var(--bg-rose-soft)"
                stroke={isFocusedOnly('time') ? 'var(--rose-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('time') ? '2' : '1.1'}
              />
              <text
                x="186"
                y="204"
                textAnchor="middle"
                fill="var(--rose-deep)"
                fontSize="11"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                02. MIDDLE-MANAGER RELAY
              </text>
              <text
                x="186"
                y="221"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="10"
                fontFamily="var(--font-sans)"
              >
                Passing slide decks &amp; waiting on approvals
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('brain') ? 'all' : 'brain')}
              className="cursor-pointer"
              opacity={isHighlighted('brain') ? 1 : 0.34}
            >
              <line
                x1="286"
                y1="176"
                x2="342"
                y2="176"
                stroke="var(--rose-deep)"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <rect
                x="342"
                y="126"
                width="116"
                height="102"
                rx="10"
                fill="var(--bg-rose-soft)"
                stroke={isFocusedOnly('brain') ? 'var(--rose-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('brain') ? '2' : '1.1'}
              />
              <text
                x="400"
                y="148"
                textAnchor="middle"
                fill="var(--rose-deep)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                03. RENTED
              </text>
              <text
                x="400"
                y="163"
                textAnchor="middle"
                fill="var(--rose-deep)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                CLOUD AI API
              </text>
              <text
                x="400"
                y="184"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                Metered token toll
              </text>
              <text
                x="400"
                y="200"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                Remote kill-switch
              </text>
              <text
                x="400"
                y="216"
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize="9.2"
                fontFamily="var(--font-mono)"
              >
                Closed weights
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('physical') ? 'all' : 'physical')}
              className="cursor-pointer"
              opacity={isHighlighted('physical') ? 1 : 0.34}
            >
              <polygon
                points="53,242 319,242 350,302 22,302"
                fill="var(--bg-mist)"
                stroke={isFocusedOnly('physical') ? 'var(--rose-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('physical') ? '2' : '1.1'}
              />
              <text
                x="186"
                y="266"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="11"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                04. TRAPPED FIELD WORKERS &amp; CUSTOMERS
              </text>
              <text
                x="186"
                y="285"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="10"
                fontFamily="var(--font-sans)"
              >
                10,000-person overhead + dealer part-pairing locks
              </text>
            </g>

            <line
              x1="28"
              y1="334"
              x2="454"
              y2="334"
              stroke="var(--line-divider)"
              strokeWidth="1"
            />
            <text x="28" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              ROUTING HOPS
            </text>
            <text x="28" y="378" fill="var(--rose-deep)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              5 layers of delay
            </text>

            <text x="178" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              SOFTWARE RENT
            </text>
            <text x="178" y="378" fill="var(--rose-deep)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              $900k+/yr seats
            </text>

            <text x="328" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              REPAIR &amp; AI
            </text>
            <text x="328" y="378" fill="var(--ink-primary)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              Dealer-locked
            </text>

            <line
              x1="500"
              y1="32"
              x2="500"
              y2="384"
              stroke="var(--line-control)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <rect
              x="476"
              y="188"
              width="48"
              height="40"
              rx="8"
              fill="var(--bg-surface)"
              stroke="var(--line-control)"
              strokeWidth="1.2"
            />
            <text
              x="500"
              y="205"
              textAnchor="middle"
              fill="var(--blue-deep)"
              fontSize="10"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              OSA
            </text>
            <text
              x="500"
              y="219"
              textAnchor="middle"
              fill="var(--ink-muted)"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              FLIP
            </text>

            <rect
              x="528"
              y="10"
              width="462"
              height="396"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--line-divider)"
              strokeWidth="1.25"
            />

            <text
              x="546"
              y="36"
              fill="var(--blue-deep)"
              fontSize="13"
              fontWeight="600"
              fontFamily="var(--font-sans)"
            >
              OPEN INTELLIGENCE AT THE EDGE
            </text>
            <text
              x="546"
              y="53"
              fill="var(--ink-body)"
              fontSize="11.5"
              fontFamily="var(--font-sans)"
            >
              Shared local open core + sovereign 4-to-5-person human edge
            </text>
            <rect
              x="876"
              y="21"
              width="96"
              height="22"
              rx="6"
              fill="var(--bg-sky-soft)"
            />
            <text
              x="924"
              y="36"
              textAnchor="middle"
              fill="var(--blue-deep)"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
            >
              $0/MO TOLL
            </text>

            <circle
              cx="759"
              cy="198"
              r="108"
              fill="none"
              stroke="var(--line-control)"
              strokeWidth="1.1"
              strokeDasharray="4 4"
            />

            <line x1="759" y1="120" x2="759" y2="158" stroke="var(--blue-action)" strokeWidth="1.6" />
            <line x1="660" y1="198" x2="683" y2="198" stroke="var(--blue-action)" strokeWidth="1.6" />
            <line x1="835" y1="198" x2="858" y2="198" stroke="var(--blue-action)" strokeWidth="1.6" />
            <line x1="759" y1="238" x2="759" y2="274" stroke="var(--blue-action)" strokeWidth="1.6" />

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('memory') ? 'all' : 'memory')}
              className="cursor-pointer"
              opacity={isHighlighted('memory') || isHighlighted('brain') ? 1 : 0.34}
            >
              <rect
                x="683"
                y="158"
                width="152"
                height="80"
                rx="12"
                fill="var(--bg-sky-soft)"
                stroke={
                  isFocusedOnly('memory') || isFocusedOnly('brain')
                    ? 'var(--blue-deep)'
                    : 'var(--blue-action)'
                }
                strokeWidth={isFocusedOnly('memory') || isFocusedOnly('brain') ? '2.2' : '1.5'}
              />
              <text
                x="759"
                y="180"
                textAnchor="middle"
                fill="var(--blue-deep)"
                fontSize="11"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                01 + 03. OPEN CORE
              </text>
              <text
                x="759"
                y="198"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                $4,800 Local Server
              </text>
              <text
                x="759"
                y="215"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                Open AI + State DB + Law
              </text>
              <text
                x="759"
                y="229"
                textAnchor="middle"
                fill="var(--blue-deep)"
                fontSize="9.2"
                fontFamily="var(--font-mono)"
              >
                0 middle managers
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('time') ? 'all' : 'time')}
              className="cursor-pointer"
              opacity={isHighlighted('time') ? 1 : 0.34}
            >
              <rect
                x="679"
                y="70"
                width="160"
                height="50"
                rx="10"
                fill="var(--bg-surface)"
                stroke={isFocusedOnly('time') ? 'var(--blue-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('time') ? '2' : '1.1'}
              />
              <text
                x="759"
                y="92"
                textAnchor="middle"
                fill="var(--blue-deep)"
                fontSize="10.8"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                02. THE EDGE: BUILDERS
              </text>
              <text
                x="759"
                y="108"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                100% craft, zero slide relays
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('time') ? 'all' : 'time')}
              className="cursor-pointer"
              opacity={isHighlighted('time') ? 1 : 0.34}
            >
              <rect
                x="542"
                y="172"
                width="118"
                height="52"
                rx="10"
                fill="var(--bg-surface)"
                stroke={isFocusedOnly('time') ? 'var(--blue-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('time') ? '2' : '1.1'}
              />
              <text
                x="601"
                y="194"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                HUMAN JUDGMENT
              </text>
              <text
                x="601"
                y="210"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                Taste &amp; local trust
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('brain') ? 'all' : 'brain')}
              className="cursor-pointer"
              opacity={isHighlighted('brain') ? 1 : 0.34}
            >
              <rect
                x="858"
                y="172"
                width="118"
                height="52"
                rx="10"
                fill="var(--bg-surface)"
                stroke={isFocusedOnly('brain') ? 'var(--blue-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('brain') ? '2' : '1.1'}
              />
              <text
                x="917"
                y="194"
                textAnchor="middle"
                fill="var(--blue-deep)"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                03. SOVEREIGN AI
              </text>
              <text
                x="917"
                y="210"
                textAnchor="middle"
                fill="var(--ink-body)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                No remote off-switch
              </text>
            </g>

            <g
              onClick={() => setActiveOrgan(isFocusedOnly('physical') ? 'all' : 'physical')}
              className="cursor-pointer"
              opacity={isHighlighted('physical') ? 1 : 0.34}
            >
              <rect
                x="663"
                y="274"
                width="192"
                height="50"
                rx="10"
                fill="var(--bg-sky-soft)"
                stroke={isFocusedOnly('physical') ? 'var(--blue-deep)' : 'var(--line-control)'}
                strokeWidth={isFocusedOnly('physical') ? '2' : '1.1'}
              />
              <text
                x="759"
                y="296"
                textAnchor="middle"
                fill="var(--blue-deep)"
                fontSize="10.8"
                fontWeight="600"
                fontFamily="var(--font-sans)"
              >
                04. 4–5 PERSON EDGE CREW
              </text>
              <text
                x="759"
                y="312"
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="9.8"
                fontFamily="var(--font-sans)"
              >
                Expired patents + open robotics
              </text>
            </g>

            <line
              x1="546"
              y1="334"
              x2="972"
              y2="334"
              stroke="var(--line-divider)"
              strokeWidth="1"
            />
            <text x="546" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              ROUTING HOPS
            </text>
            <text x="546" y="378" fill="var(--blue-deep)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              0 middlemen
            </text>

            <text x="696" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              OWNED HARDWARE
            </text>
            <text x="696" y="378" fill="var(--blue-deep)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              $4,800 one-time
            </text>

            <text x="846" y="358" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-mono)">
              SCARCE ASSET
            </text>
            <text x="846" y="378" fill="var(--ink-primary)" fontSize="13.5" fontWeight="600" fontFamily="var(--font-sans)">
              Edge judgment
            </text>
          </svg>
        </div>

        <div className="mt-4 overflow-x-auto rounded-[12px] border border-[var(--line-divider)] subtle-band">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--line-divider)] text-[12px]">
                <th className="px-4 py-3 font-medium text-[var(--ink-muted)]">Part of a company</th>
                <th className="px-4 py-3 font-semibold text-[var(--rose-deep)]">Old corporate pyramid</th>
                <th className="px-4 py-3 font-semibold text-[var(--blue-deep)]">Open intelligence at the edge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-divider)] bg-[var(--bg-surface)]">
              {COMPANY_ANATOMY.map((row) => {
                const selected = activeOrgan === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => setActiveOrgan(selected ? 'all' : row.id)}
                    className={cn(
                      'cursor-pointer align-top transition duration-150',
                      selected ? 'bg-[var(--bg-sky-soft)]' : 'hover:bg-[var(--bg-elevated)]'
                    )}
                  >
                    <th scope="row" className="px-4 py-3.5 font-semibold text-[var(--ink-primary)]">
                      <span className="mr-2 rounded-[5px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--blue-deep)]">
                        {row.indexLabel}
                      </span>
                      {row.partOfCompany}
                    </th>
                    <td className="px-4 py-3.5 leading-[1.5] text-[var(--ink-body)]">
                      {row.oldPyramid}
                    </td>
                    <td className="px-4 py-3.5 leading-[1.5] text-[var(--ink-primary)]">
                      {row.openEdge}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
