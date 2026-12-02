// Key facts card for the top of a page: <Facts items={[{ label, value }]} />
export default function Facts({ items = [] }) {
  return (
    <dl className="facts">
      {items.map((it) => (
        <div key={it.label} className="facts-item">
          <dt>{it.label}</dt>
          <dd>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
