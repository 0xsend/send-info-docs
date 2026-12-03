import Link from 'next/link';

// Brand mark (official /s icon) + "Send info". See the Send brand kit.
export default function SiteHeader() {
  return (
    <Link href="/" className="header-brand" aria-label="Send info homepage">
      <img src="/img/brand/send-mark.png" alt="" width={36} height={36} className="header-mark" />
      <span className="header-name">Send info</span>
    </Link>
  );
}
