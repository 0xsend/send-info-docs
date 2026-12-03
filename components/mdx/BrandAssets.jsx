// Logo cards with downloads: <BrandAssets items={[{ name, src, png, svg, dark, icon }]} />
export function BrandAssets({ items = [] }) {
  return (
    <div className="brand-grid">
      {items.map((it) => (
        <div key={it.name} className="brand-asset">
          <div className={`brand-asset-view${it.dark ? ' on-dark' : ''}`}>
            <img src={it.src} alt={it.name} className={it.icon ? 'is-icon' : undefined} />
          </div>
          <div className="brand-asset-row">
            <span className="brand-asset-name">{it.name}</span>
            <span className="brand-asset-files">
              {it.png && <a href={it.png} download aria-label={`Download ${it.name} as PNG`}>PNG</a>}
              {it.svg && <a href={it.svg} download aria-label={`Download ${it.name} as SVG`}>SVG</a>}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

// Color swatches: <BrandColors items={[{ name, hex }]} />
export function BrandColors({ items = [] }) {
  return (
    <div className="brand-colors">
      {items.map((c) => (
        <div key={c.hex} className="brand-color">
          <span className="brand-color-chip" style={{ background: c.hex }} />
          <span className="brand-color-name">{c.name}</span>
          <span className="brand-color-hex">{c.hex}</span>
        </div>
      ))}
    </div>
  );
}
