import { DataTable, Stats } from './mdx/Blocks.jsx';

// ============ DATA ============
const acquisitions = [
  // June and July yield were deployed late, in one 2,748.64 -> 23,500 CC swap.
  // Split across the two tranche dates; CC allocated so each tranche prices near
  // CC spot on its date (0.125 on Jul 8, 0.100 on Aug 12) while the totals hold.
  { date: 'August 2026', cusdSpent: 926.40, ccAcquired: 9131.14 },
  { date: 'July 2026', cusdSpent: 1822.24, ccAcquired: 14368.86 },
  { date: 'June 2026', cusdSpent: 3153.07, ccAcquired: 20366.66 },
  { date: 'May 2026', cusdSpent: 3071.75, ccAcquired: 19701 },
  { date: 'April 2026', cusdSpent: 21397.00, ccAcquired: 143333 },
];

const fundData = {
  yieldEarned: 30370.46,
  ccAcquired: acquisitions.reduce((sum, a) => sum + a.ccAcquired, 0),
  cusdSpent: acquisitions.reduce((sum, a) => sum + a.cusdSpent, 0),
  ccDeployed: 0,
  lastUpdated: 'September 2025 – July 2026',
  multisigUrl: 'https://lighthouse.fivenorth.io/party/cantonwallet-cusd-ecosystem-fund%3A%3A1220e06619076b7db52340b1d53432385b986c1cf072611afa12a9588ad261fd8d57',
};

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const price = (spent: number, acquired: number) => `$${(spent / acquired).toFixed(4)}`;

// Key figures at the top of the CUSD Ecosystem Fund page
export function FundStats() {
  return (
    <div className="data-page">
      <Stats items={[
        { label: 'Yield earned', value: fmt(fundData.yieldEarned), note: '90% of CUSD reserve revenue, via Brale' },
        { label: 'CC acquired', value: fundData.ccAcquired.toLocaleString('en-US'), note: 'Bought with that yield' },
        { label: 'CC deployed', value: fundData.ccDeployed > 0 ? fundData.ccDeployed.toLocaleString('en-US') : '—', note: 'Grants and incentives' },
      ]} />
      <p className="updated">{fundData.lastUpdated}</p>
    </div>
  );
}

// Purchases of CC, with totals
export function FundHistory() {
  return (
    <DataTable
      columns={[{ label: 'Date' }, { label: 'CUSD spent', num: true }, { label: 'CC acquired', num: true }, { label: 'Average price', num: true }]}
      total={['Total', fmt(fundData.cusdSpent), fundData.ccAcquired.toLocaleString('en-US'), price(fundData.cusdSpent, fundData.ccAcquired)]}
      rows={acquisitions.map((a) => [a.date, fmt(a.cusdSpent), a.ccAcquired.toLocaleString('en-US'), price(a.cusdSpent, a.ccAcquired)])}
    />
  );
}
