// Shared blocks for info pages. Build pages from these instead of inline styles.

// Big figures: <Stats items={[{ label, value, note }]} />
export function Stats({ items = [] }) {
  return (
    <dl className="stats" data-count={items.length}>
      {items.map((it) => (
        <div key={it.label} className="stats-item">
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
          {it.note && <span className="stats-note">{it.note}</span>}
        </div>
      ))}
    </dl>
  );
}

// Numbered steps: <Steps items={[{ title, desc }]} />
export function Steps({ items = [] }) {
  return (
    <ol className="steps">
      {items.map((it, i) => (
        <li key={it.title} className="steps-item">
          <span className="steps-num" aria-hidden="true">{i + 1}</span>
          <span className="steps-title">{it.title}</span>
          <span className="steps-desc">{it.desc}</span>
        </li>
      ))}
    </ol>
  );
}

// Label and detail list in one card: <Rows items={[{ label, detail, aside, href }]} />
export function Rows({ items = [] }) {
  return (
    <dl className="rows">
      {items.map((it) => (
        <div key={it.label} className={`rows-item${it.detail ? '' : ' rows-item--short'}`}>
          <dt>{it.label}</dt>
          {it.detail && <dd>{it.detail}</dd>}
          {it.aside && (
            <dd className="rows-aside">
              {it.href ? <a href={it.href} target="_blank" rel="noreferrer">{it.aside} ↗</a> : it.aside}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

// Plain cards: <Cards items={[{ title, desc, meta }]} />
export function Cards({ items = [] }) {
  return (
    <div className="cards" data-count={items.length}>
      {items.map((it) => (
        <div key={it.title} className="cards-item">
          <span className="cards-title">{it.title}</span>
          <span className="cards-desc">{it.desc}</span>
          {it.meta && <span className="cards-meta">{it.meta}</span>}
        </div>
      ))}
    </div>
  );
}

// Buttons under an intro: <Actions items={[{ label, href }]} />. The first one is primary.
export function Actions({ items = [] }) {
  return (
    <div className="actions">
      {items.map((it, i) => {
        const external = /^https?:/.test(it.href);
        return (
          <a key={it.label} href={it.href} className={`btn ${i === 0 ? 'btn-primary' : 'btn-secondary'}`} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {it.label}
          </a>
        );
      })}
    </div>
  );
}

// Share of a whole: <Split items={[{ label, value, pct, color, desc }]} />
export function Split({ items = [] }) {
  return (
    <div className="split">
      <div className="split-bar" aria-hidden="true">
        {items.map((it) => <span key={it.label} style={{ flexGrow: it.pct, background: it.color }} />)}
      </div>
      <dl className="split-list">
        {items.map((it) => (
          <div key={it.label} className="split-item">
            <dt><span className="split-dot" style={{ background: it.color }} />{it.label}</dt>
            {it.desc && <dd className="split-desc">{it.desc}</dd>}
            <dd className="split-value">{it.value ?? `${it.pct}%`}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Every table scrolls inside its own card on small screens.
export function Table(props) {
  return <div className="table-card"><table {...props} /></div>;
}

// Data table. Columns: [{ label, num }]. `total` is an optional emphasised row.
export function DataTable({ columns = [], rows = [], total }) {
  const cls = (i) => (columns[i]?.num ? 'num' : undefined);
  return (
    <Table className="data-table">
      <thead><tr>{columns.map((c, i) => <th key={c.label} className={cls(i)}>{c.label}</th>)}</tr></thead>
      <tbody>
        {total && <tr className="is-total">{total.map((v, i) => <td key={i} className={cls(i)}>{v}</td>)}</tr>}
        {rows.map((r, ri) => <tr key={ri}>{r.map((v, i) => <td key={i} className={cls(i)}>{v}</td>)}</tr>)}
      </tbody>
    </Table>
  );
}

// Small print at the end of a page.
export function Note({ children }) {
  return <div className="small-print">{children}</div>;
}
