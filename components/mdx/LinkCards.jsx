// Row of link cards: <LinkCards items={[{ title, desc, href }]} />
// Off-site links open in a new tab.
export default function LinkCards({ items = [] }) {
  return (
    <div className="link-cards">
      {items.map((it) => {
        const external = /^https?:/.test(it.href);
        return (
          <a key={it.title} href={it.href} className="link-card" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
            <span className="link-card-title">{it.title}</span>
            {it.desc && <span className="link-card-desc">{it.desc}</span>}
            <span className="link-card-arrow" aria-hidden="true">↗</span>
          </a>
        );
      })}
    </div>
  );
}
