'use client';

import Link from 'next/link';

// Sticky bar above every page: breadcrumb on the left, search and the one
// green action on the right. Search reuses the sidebar's ⌘K dialog.
export default function TopBar({ crumbs = [] }) {
  const openSearch = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, ctrlKey: true, bubbles: true }));
  };
  return (
    <div className="topbar">
      <nav className="topbar-crumbs" aria-label="Breadcrumb">
        <Link href="/" className="crumb">Home</Link>
        {crumbs.map((c, i) => (
          <span key={i} className="crumb-wrap">
            <span className="crumb-sep">/</span>
            {c.href ? <Link href={c.href} className="crumb">{c.label}</Link> : <span className="crumb crumb-current">{c.label}</span>}
          </span>
        ))}
      </nav>
      <div className="topbar-actions">
        <button type="button" className="topbar-search" onClick={openSearch}>
          <span className="material-symbols-outlined" aria-hidden="true">search</span>
          <span>Search</span>
          <kbd>⌘K</kbd>
        </button>
        <a className="btn btn-primary btn-sm" href="https://send.app" target="_blank" rel="noreferrer">Open Send</a>
      </div>
    </div>
  );
}
