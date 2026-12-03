// Brand hero: light canvas, sentence-case headline. The home page adds two
// tilted photo cards (approved brand photos); section pages are text only.
export default function WelcomeHero({
  title = 'Anyone can be good with money',
  sub = 'How Send works: the app, the network and the numbers behind it.',
  photos = true,
}) {
  return (
    <section className={`brand-hero${photos ? '' : ' brand-hero--text'}`} aria-label={title}>
      {photos && <div className="brand-hero-photo brand-hero-photo--left" style={{ backgroundImage: "url('/img/brand/cafe.webp')" }} />}
      <div className="brand-hero-copy">
        <h1 className="brand-hero-title">{title}</h1>
        {sub && <p className="brand-hero-sub">{sub}</p>}
      </div>
      {photos && <div className="brand-hero-photo brand-hero-photo--right" style={{ backgroundImage: "url('/img/brand/cap.jpg')" }} />}
    </section>
  );
}
