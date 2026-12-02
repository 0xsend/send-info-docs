import Link from 'next/link';
import Image from 'next/image';

// Home page: brand hero, product bento, and the "about Send" row.
// Product icons are the existing product logos in /public/img.

const PRODUCTS = [
  { key: 'send-mobile-apps', title: 'Send', desc: 'The money app. Move it, track it, save it, invest it.', img: '/img/sendapps.png', feature: true },
  { key: 'send-token', title: 'Send Token', desc: 'SEND, the token behind the Send network.', img: '/img/sendtoken.png' },
  { key: 'cusd-stablecoin', title: 'CUSD', desc: 'A dollar stablecoin on Canton.', img: '/img/cusdstablecoin.jpg' },
  { key: 'send-safe', title: 'Send Safe', desc: 'A multisig wallet on Canton.', img: '/img/sendapps.png' },
  { key: 'send-connect', title: 'Send Connect', desc: 'A browser wallet for Canton apps.', img: '/img/sendapps.png' },
  { key: 'pool-party', title: 'Pool Party', desc: 'An AMM on Canton.', img: '/img/PoolParty_Icon.png' },
  { key: 'asset-relayer', title: 'Asset Relayer', desc: 'The bridge between Base and Canton.', img: '/img/asset-relayer.svg' },
];

const ABOUT = [
  { key: 'welcome', title: 'Send Foundation', desc: 'Who we are, our vision and team.', icon: 'diversity_3' },
  { key: 'finance', title: 'Finance', desc: 'Revenue, business models and funding.', icon: 'bar_chart' },
  { key: 'miscellaneous', title: 'Roadmap and brand', desc: 'What we are building, plus logos and links.', icon: 'map' },
  { key: 'legal', title: 'Legal', desc: 'Terms, privacy and disclosures.', icon: 'gavel' },
];

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

export default function HomeLanding() {
  const [feature, ...rest] = PRODUCTS;
  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-eyebrow">Send info</p>
          <h1 className="home-title">Anyone can be good with money</h1>
          <p className="home-sub">
            Everything about Send in one place: the app, the network behind it, and the numbers.
          </p>
          <div className="home-ctas">
            <a className="btn btn-primary" href="https://send.app" target="_blank" rel="noreferrer">Open Send</a>
            <Link className="btn btn-secondary" href="/docs/send-mobile-apps">How Send works</Link>
          </div>
        </div>
        <div className="home-hero-art" aria-hidden="true">
          <div className="art-photo art-photo-a" />
          <div className="art-photo art-photo-b" />
          <div className="art-card">
            <span className="art-check">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </span>
            <span>
              <span className="art-card-amount">$50.00</span>
              <span className="art-card-label">Added to Cash</span>
            </span>
          </div>
        </div>
      </section>

      <section className="home-block">
        <h2 className="home-h2">Products</h2>
        <div className="bento">
          <Link href={`/docs/${feature.key}`} className="bento-card bento-feature">
            <div className="bento-feature-copy">
              <Image src={feature.img} alt="" width={56} height={56} className="bento-icon" />
              <div className="bento-title">{feature.title}</div>
              <div className="bento-desc">{feature.desc}</div>
              <span className="bento-link">Explore Send <Arrow /></span>
            </div>
            <div className="bento-feature-art" aria-hidden="true">
              <div className="ui-card ui-sent">
                <span className="ui-sent-to">$45 to /roommate</span>
                <span className="ui-sent-pill">Sent</span>
              </div>
              <div className="ui-card ui-goal">
                <span className="ui-ring"><span className="ui-ring-inner" /></span>
                <span>
                  <span className="ui-goal-name">Japan trip</span>
                  <span className="ui-goal-meta">$2,160 · 72%</span>
                </span>
              </div>
            </div>
          </Link>
          {rest.map((p, i) => (
            <Link key={p.key} href={`/docs/${p.key}`} className={`bento-card${i >= rest.length - 2 ? ' bento-wide' : ''}`}>
              <div className="bento-row">
                <Image src={p.img} alt="" width={44} height={44} className="bento-icon" />
                <span className="bento-arrow"><Arrow /></span>
              </div>
              <div className="bento-title">{p.title}</div>
              <div className="bento-desc">{p.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-block">
        <h2 className="home-h2">About Send</h2>
        <div className="about-grid">
          {ABOUT.map((a) => (
            <Link key={a.key} href={`/docs/${a.key}`} className="bento-card about-card">
              <span className="about-icon material-symbols-outlined" aria-hidden="true">{a.icon}</span>
              <div className="bento-title">{a.title}</div>
              <div className="bento-desc">{a.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
