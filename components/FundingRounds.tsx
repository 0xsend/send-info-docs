'use client';

import { useState } from 'react';
import { DataTable, Stats } from './mdx/Blocks.jsx';

// ============ FUNDING DATA ============
const fundingRounds = [
  { round: 1, label: 'TGE', date: 'June 2023', amount: 340000, price: 0.0034, tokens: 100000000, contributors: 171 },
  { round: 2, label: 'Round 2', date: 'August 2023', amount: 100000, price: 0.01, tokens: 10000000, contributors: 5 },
  { round: 3, label: 'Round 3', date: 'May 2024', amount: 150000, price: 0.03125, tokens: 4800000, contributors: 1 },
  { round: 4, label: 'Round 4', date: 'January 2025', amount: 100000, price: 0.0143, tokens: 7000000, contributors: 2 },
];

const totalRaised = fundingRounds.reduce((sum, r) => sum + r.amount, 0);
const totalTokensSold = fundingRounds.reduce((sum, r) => sum + r.tokens, 0);
const totalContributors = fundingRounds.reduce((sum, r) => sum + r.contributors, 0);
const avgPrice = totalRaised / totalTokensSold;

// ============ FORMATTERS ============
const fmt = (n: number) => `$${n.toLocaleString()}`;
const fmtNum = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(0)}K` : n.toLocaleString();
const fmtPrice = (n: number) => `$${n.toFixed(4)}`;
const MONO = '"Send Sans", system-ui, sans-serif';

// ============ AMOUNT RAISED CHART ============
function FundingChart() {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxAmount = Math.max(...fundingRounds.map(r => r.amount));

  const w = 600, h = 260;
  const pad = { top: 40, right: 24, bottom: 56, left: 56 };
  const iw = w - pad.left - pad.right;
  const ih = h - pad.top - pad.bottom;

  const barW = Math.min(iw / fundingRounds.length - 24, 80);

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      {/* Y-axis grid */}
      {[0, 0.5, 1].map((ratio, i) => {
        const y = pad.top + ih * (1 - ratio);
        const val = maxAmount * ratio;
        return (
          <g key={i}>
            <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke="#f0f0f0" />
            <text x={pad.left - 8} y={y + 3} textAnchor="end" fontSize="12" fill="#808080" fontFamily={MONO}>
              {val >= 1000 ? `$${(val / 1000).toFixed(0)}K` : `$${val.toFixed(0)}`}
            </text>
          </g>
        );
      })}

      {/* Bars: amount raised */}
      {fundingRounds.map((r, i) => {
        const x = pad.left + (i + 0.5) * (iw / fundingRounds.length) - barW / 2;
        const barH = (r.amount / maxAmount) * ih;
        const isHov = hovered === i;
        const dim = hovered !== null && !isHov;

        return (
          <g key={r.round} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: 'pointer' }}>
            <rect x={x} y={pad.top} width={barW} height={ih} fill="transparent" />
            <rect
              x={x} y={pad.top + ih - barH} width={barW} height={barH}
              fill="#1A1A1A" rx="4"
              opacity={dim ? 0.2 : 1}
              style={{ transition: 'opacity 0.15s' }}
            />

            {/* Price label above each bar (always visible) */}
            <text x={x + barW / 2} y={pad.top + ih - barH - 8} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1A1A1A" fontFamily={MONO} opacity={dim ? 0.4 : 1}>
              {fmtPrice(r.price)}
            </text>

            {/* Tooltip — shows raised and contributors */}
            {isHov && (
              <g>
                <rect x={x + barW / 2 - 70} y={pad.top + ih - barH - 78} width="140" height="44" rx="6" fill="#1A1A1A" />
                <text x={x + barW / 2} y={pad.top + ih - barH - 60} textAnchor="middle" fontSize="13" fill="#808080" fontFamily={MONO}>Raised</text>
                <text x={x + barW / 2} y={pad.top + ih - barH - 44} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFF" fontFamily={MONO}>{fmt(r.amount)}</text>
              </g>
            )}

            {/* X labels */}
            <text x={x + barW / 2} y={h - 28} textAnchor="middle" fontSize="12" fontWeight="600" fill={isHov ? '#1A1A1A' : '#4D4D4D'} fontFamily={MONO}>
              R{r.round}
            </text>
            <text x={x + barW / 2} y={h - 10} textAnchor="middle" fontSize="12" fill="#808080" fontFamily={MONO}>
              {r.date.split(' ')[0].substring(0, 3)} '{r.date.split(' ')[1].slice(-2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ============ MAIN COMPONENT ============
export default function FundingRounds() {
  return (
    <div className="data-page">
      <Stats items={[
        { label: 'Total raised', value: fmt(totalRaised), note: `${fundingRounds.length} rounds` },
        { label: 'Tokens sold', value: fmtNum(totalTokensSold), note: `${((totalTokensSold / 1_000_000_000) * 100).toFixed(1)}% of supply` },
        { label: 'Average price', value: fmtPrice(avgPrice), note: 'Weighted across all rounds' },
        { label: 'Contributors', value: totalContributors, note: 'Across all rounds' },
      ]} />

      <h2 id="raised-by-round">Raised by round</h2>
      <p>Bars show the amount raised. The price per token is above each bar.</p>
      <div className="data-card chart-scroll"><FundingChart /></div>

      <h2 id="all-rounds">All rounds</h2>
      <DataTable
        columns={[{ label: 'Round' }, { label: 'Date' }, { label: 'Raised', num: true }, { label: 'Price', num: true }, { label: 'Tokens', num: true }, { label: 'Contributors', num: true }]}
        total={['Total', '', fmt(totalRaised), '', fmtNum(totalTokensSold), totalContributors]}
        rows={fundingRounds.map((r) => [<strong key="r">{r.label === 'TGE' ? 'Round 1 (TGE)' : `Round ${r.round}`}</strong>, r.date, fmt(r.amount), fmtPrice(r.price), fmtNum(r.tokens), r.contributors])}
      />
    </div>
  );
}
