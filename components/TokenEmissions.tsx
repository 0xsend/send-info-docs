'use client';

import { useState } from 'react';
import { DataTable, Split, Stats } from './mdx/Blocks.jsx';

// ============ TOKEN DATA ============
const tokenData = {
  totalSupply: 1_000_000_000,
  circulating: 358_222_439,
  nonCirculating: 641_777_561,
  circulationRate: 35.82,
  asOf: 'November 2026',
  lastUpdated: 'November 9, 2026',

  allocations: [
    { name: 'Rewards', allocation: 300_000_000, remaining: 218_769_521, color: '#1A1A1A' },
    { name: 'Treasury', allocation: 200_000_000, remaining: 204_463_040, color: '#4D4D4D' },
    { name: 'Exchange Listings', allocation: 200_000_000, remaining: 110_000_000, color: '#808080' },
    { name: 'Team', allocation: 100_000_000, remaining: 50_575_000, color: '#A6A6A6' },
    { name: 'Contributors', allocation: 100_000_000, remaining: 57_970_000, color: '#C9C9C9' },
    { name: 'Liquidity', allocation: 100_000_000, remaining: 0, color: '#E0E0E0' },
  ],

  quarterlyData: [
    { date: 'Q2 2023', circulating: 182_449_794, qoqChange: null, qoqPct: null },
    { date: 'Q3 2023', circulating: 189_880_233, qoqChange: 7_430_439, qoqPct: 4.07 },
    { date: 'Q4 2023', circulating: 224_759_135, qoqChange: 34_878_902, qoqPct: 18.37 },
    { date: 'Q1 2024', circulating: 236_713_673, qoqChange: 11_954_538, qoqPct: 5.32 },
    { date: 'Q2 2024', circulating: 259_363_161, qoqChange: 22_649_488, qoqPct: 9.57 },
    { date: 'Q3 2024', circulating: 267_327_217, qoqChange: 7_964_056, qoqPct: 3.07 },
    { date: 'Q4 2024', circulating: 273_189_782, qoqChange: 5_862_565, qoqPct: 2.19 },
    { date: 'Q1 2025', circulating: 293_206_750, qoqChange: 20_016_968, qoqPct: 7.33 },
    { date: 'Q2 2025', circulating: 297_669_917, qoqChange: 4_463_167, qoqPct: 1.52 },
    { date: 'Q3 2025', circulating: 315_544_897, qoqChange: 17_874_980, qoqPct: 6.00 },
    { date: 'Q4 2025', circulating: 327_985_505, qoqChange: 12_440_608, qoqPct: 3.94 },
    { date: 'Q1 2026', circulating: 346_292_487, qoqChange: 18_306_982, qoqPct: 5.58 },
    { date: 'Q2 2026', circulating: 353_651_363, qoqChange: 7_358_876, qoqPct: 2.12 },
    { date: 'Q3 2026', circulating: 356_671_471, qoqChange: 3_020_108, qoqPct: 0.85 },
    { date: 'Q4 2026', circulating: 358_222_439, qoqChange: 1_550_968, qoqPct: 0.43 },
  ],

  inflationData: [
    { period: 'Q3 \'23', annualized: 16.3, tokens: 7_430_439 },
    { period: 'Q4 \'23', annualized: 73.5, tokens: 34_878_902 },
    { period: 'Q1 \'24', annualized: 21.3, tokens: 11_954_538 },
    { period: 'Q2 \'24', annualized: 38.3, tokens: 22_649_488 },
    { period: 'Q3 \'24', annualized: 12.3, tokens: 7_964_056 },
    { period: 'Q4 \'24', annualized: 8.8, tokens: 5_862_565 },
    { period: 'Q1 \'25', annualized: 29.3, tokens: 20_016_968 },
    { period: 'Q2 \'25', annualized: 6.1, tokens: 4_463_167 },
    { period: 'Q3 \'25', annualized: 24.0, tokens: 17_874_980 },
    { period: 'Q4 \'25', annualized: 15.8, tokens: 12_440_608 },
    { period: 'Q1 \'26', annualized: 22.3, tokens: 18_306_982 },
    { period: 'Q2 \'26', annualized: 8.5, tokens: 7_358_876 },
    { period: 'Q3 \'26', annualized: 3.4, tokens: 3_020_108 },
    { period: 'Q4 \'26', annualized: 1.7, tokens: 1_550_968 },
  ],

  vestingProgress: [
    { name: 'Team', initial: 100_000_000, released: 49_425_000, pct: 49.4 },
    { name: 'Contributors', initial: 100_000_000, released: 42_030_000, pct: 42.0 },
    { name: 'Rewards', initial: 300_000_000, released: 81_230_479, pct: 27.1 },
  ],
};

// ============ CHART COLORS ============
const theme = {
  bg: '#FFFFFF',
  text: '#1A1A1A',
  textDim: '#808080',
  hairline: '#EFEFEF',
  brand: '#33C940',
  mono: '"Send Sans", system-ui, sans-serif',
};

// ============ FORMATTERS ============
const fmt = (num: number) => num.toLocaleString();
const fmtM = (num: number) => `${(num / 1_000_000).toFixed(1)}M`;
const fmtPct = (num: number) => `${num.toFixed(1)}%`;
const shortQ = (d: string) => d.replace(' 20', " '");

// ============ CIRCULATING SUPPLY CHART ============
function SupplyChart() {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = tokenData.quarterlyData;
  const maxVal = 400_000_000;
  const minVal = 150_000_000;
  const range = maxVal - minVal;

  const w = 720, h = 250;
  const pad = { top: 16, right: 12, bottom: 30, left: 50 };
  const iw = w - pad.left - pad.right;
  const ih = h - pad.top - pad.bottom;

  const points = data.map((d, i) => ({
    x: pad.left + (i / (data.length - 1)) * iw,
    y: pad.top + ((maxVal - d.circulating) / range) * ih,
    data: d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x},${pad.top + ih} L${points[0].x},${pad.top + ih} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="supplyFillWiki" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={theme.brand} stopOpacity="0.18" />
          <stop offset="100%" stopColor={theme.brand} stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {[0, 0.5, 1].map((ratio, i) => {
        const y = pad.top + ih * (1 - ratio);
        const val = minVal + range * ratio;
        return (
          <g key={i}>
            <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke={theme.hairline} />
            <text x={pad.left - 8} y={y + 3} textAnchor="end" fontSize="12" fill={theme.textDim} fontFamily={theme.mono}>{fmtM(val)}</text>
          </g>
        );
      })}

      <path d={areaPath} fill="url(#supplyFillWiki)" />
      <path d={linePath} fill="none" stroke={theme.brand} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {points.map((p, i) => {
        const isHov = hovered === i;
        const isLast = i === points.length - 1;
        return (
          <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: 'pointer' }}>
            <rect x={p.x - iw / data.length / 2} y={pad.top} width={iw / data.length} height={ih} fill="transparent" />
            <circle cx={p.x} cy={p.y} r={isHov || isLast ? 5 : 3} fill={isHov || isLast ? theme.brand : theme.bg} stroke={theme.brand} strokeWidth="2" />
            {isHov && (
              <g>
                <line x1={p.x} y1={pad.top} x2={p.x} y2={pad.top + ih} stroke={theme.brand} strokeWidth="1" strokeDasharray="3,3" opacity="0.4" />
                <rect x={Math.max(pad.left, Math.min(p.x - 50, w - pad.right - 100))} y={p.y - 40} width="100" height="28" rx="6" fill={theme.text} />
                <text x={Math.max(pad.left + 50, Math.min(p.x, w - pad.right - 50))} y={p.y - 22} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" fontFamily={theme.mono}>{fmtM(p.data.circulating)}</text>
              </g>
            )}
            <text x={p.x} y={h - 4} textAnchor="middle" fontSize="12" fill={isHov ? theme.text : theme.textDim} fontWeight={isHov ? 700 : 400} fontFamily={theme.mono}>
              {p.data.date.replace(' 20', " '").replace(' ', '')}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ============ INFLATION CHART ============
function InflationChart() {
  const [hovered, setHovered] = useState<number | null>(null);
  const data = tokenData.inflationData;
  const maxVal = 80;

  const w = 720, h = 230;
  const pad = { top: 24, right: 12, bottom: 30, left: 40 };
  const iw = w - pad.left - pad.right;
  const ih = h - pad.top - pad.bottom;
  const barW = (iw / data.length) - 4;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      {[0, 0.5, 1].map((ratio, i) => {
        const y = pad.top + ih * (1 - ratio);
        return (
          <g key={i}>
            <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke={theme.hairline} />
            <text x={pad.left - 8} y={y + 3} textAnchor="end" fontSize="12" fill={theme.textDim} fontFamily={theme.mono}>{(maxVal * ratio).toFixed(0)}%</text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const x = pad.left + i * (iw / data.length) + 2;
        const barH = Math.min((d.annualized / maxVal) * ih, ih);
        const isHov = hovered === i;
        const dim = hovered !== null && !isHov;
        const color = theme.text;

        return (
          <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: 'pointer' }}>
            <rect x={x} y={pad.top} width={barW} height={ih} fill="transparent" />
            <rect x={x} y={pad.top + ih - barH} width={barW} height={barH} fill={color} rx="2" opacity={dim ? 0.2 : 1} style={{ transition: 'opacity 0.15s' }} />
            {isHov && (
              <text x={x + barW / 2} y={pad.top + ih - barH - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill={theme.text} fontFamily={theme.mono}>
                {d.annualized}%
              </text>
            )}
            <text x={x + barW / 2} y={h - 4} textAnchor="middle" fontSize="12" fill={isHov ? theme.text : theme.textDim} fontWeight={isHov ? 600 : 400} fontFamily={theme.mono}>
              {d.period}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ============ MAIN COMPONENT ============
export default function TokenEmissions() {
  const [showTable, setShowTable] = useState(false);
  const q = tokenData.quarterlyData;
  const locked = tokenData.allocations.filter((a) => a.remaining > 0);
  const status = (a: { name: string; allocation: number; remaining: number }) => {
    if (a.remaining === 0) return 'Fully distributed';
    if (a.remaining > a.allocation) return 'Accumulating';
    if (a.name === 'Team' || a.name === 'Contributors') return 'Vesting';
    return 'Active';
  };

  return (
    <div className="data-page">
      <Stats items={[
        { label: 'Circulating', value: fmtM(tokenData.circulating), note: `${fmtPct(tokenData.circulationRate)} of supply` },
        { label: 'Not circulating', value: fmtM(tokenData.nonCirculating), note: `${fmtPct(100 - tokenData.circulationRate)} of supply` },
        { label: 'Fixed cap', value: '1B', note: 'No new tokens beyond this' },
      ]} />
      <p className="updated">Last updated {tokenData.lastUpdated}</p>

      <h2 id="supply-map">Where every token is</h2>
      <div className="data-card">
        <Split items={[
          { label: 'Circulating', pct: tokenData.circulationRate, value: fmtPct(tokenData.circulationRate), color: theme.brand, desc: `${fmt(tokenData.circulating)} SEND` },
          ...locked.map((a) => {
            const pct = (a.remaining / tokenData.totalSupply) * 100;
            return { label: a.name, pct, value: fmtPct(pct), color: a.color, desc: `${fmt(a.remaining)} SEND` };
          }),
        ]} />
      </div>

      <h2 id="allocations">Allocations</h2>
      <DataTable
        columns={[{ label: 'Allocation' }, { label: 'Share', num: true }, { label: 'Status' }, { label: 'Distributed', num: true }, { label: 'Remaining', num: true }]}
        rows={tokenData.allocations.map((a) => {
          const dist = ((a.allocation - a.remaining) / a.allocation) * 100;
          return [<strong key="n">{a.name}</strong>, `${(a.allocation / tokenData.totalSupply) * 100}%`, status(a), dist < 0 ? '—' : `${dist.toFixed(0)}%`, fmtM(a.remaining)];
        })}
      />

      <h2 id="circulating-supply">Circulating supply</h2>
      <p>Each quarter from launch to today, {shortQ(q[0].date)} to {shortQ(q[q.length - 1].date)}.</p>
      <div className="data-card chart-scroll"><SupplyChart /></div>

      <h2 id="annualized-inflation">Annualized inflation</h2>
      <p>Each quarter&rsquo;s net new circulating tokens, annualized against the quarter before.</p>
      <div className="data-card chart-scroll"><InflationChart /></div>

      <h2 id="vesting-progress">Vesting progress</h2>
      <p>Team, Contributor and Rewards tokens are released over several years.</p>
      <div className="data-card progress-list">
        {tokenData.vestingProgress.map((v) => (
          <div key={v.name} className="progress">
            <div className="progress-row"><strong>{v.name}</strong><span>{fmtM(v.released)} of {fmtM(v.initial)} · {fmtPct(v.pct)}</span></div>
            <div className="progress-track"><span style={{ width: `${v.pct}%` }} /></div>
          </div>
        ))}
      </div>

      <h2 id="historical-data">Historical data</h2>
      <button type="button" className="btn btn-secondary" aria-expanded={showTable} onClick={() => setShowTable(!showTable)}>
        {showTable ? 'Hide quarterly data' : 'Show quarterly data'}
      </button>
      {showTable && (
        <DataTable
          columns={[{ label: 'Quarter' }, { label: 'Circulating', num: true }, { label: 'Change', num: true }, { label: 'Change %', num: true }]}
          rows={[...q].reverse().map((r) => [r.date, fmt(r.circulating), r.qoqChange ? `+${fmt(r.qoqChange)}` : '—', r.qoqPct ? `+${r.qoqPct.toFixed(2)}%` : '—'])}
        />
      )}
    </div>
  );
}
