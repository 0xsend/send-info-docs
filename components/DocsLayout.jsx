'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import SidebarNav from './SidebarNav';
import WelcomeHero from './WelcomeHero';
import { navigationCards } from './WelcomePage';
import SiteHeader from './SiteHeader';

const HeroIcon = ({ name }) => (
  <span className="material-symbols-outlined" style={{ fontSize: '28px', color: '#1C1B1F' }} aria-hidden="true">{name}</span>
);

const heroItemIcons = {
  'welcome/send-overview': <HeroIcon name="dashboard" />,
  'welcome/problem-statement': <HeroIcon name="error" />,
  'welcome/mission-vision-values': <HeroIcon name="hub" />,
  'welcome/team': <HeroIcon name="group" />,
  'welcome/contact': <HeroIcon name="alternate_email" />,
  'send-token/send-token-overview': <HeroIcon name="dashboard" />,
  'send-token/tokenomics': <HeroIcon name="pie_chart" />,
  'send-token/distribution': <HeroIcon name="bar_chart" />,
  'send-token/faqs': <HeroIcon name="help" />,
  'send-token/bridge': <HeroIcon name="swap_vert" />,
  'send-token/upgrade': <HeroIcon name="upgrade" />,
  'send-mobile-apps/faqs': <HeroIcon name="help" />,
  'send-mobile-apps/features': <HeroIcon name="grid_view" />,
  'send-mobile-apps/overview': <HeroIcon name="dashboard" />,
  'send-safe/overview': <HeroIcon name="dashboard" />,
  'send-safe/bridging': <HeroIcon name="route" />,
  'cusd-stablecoin/overview': <HeroIcon name="dashboard" />,
  'cusd-stablecoin/buybacks': <HeroIcon name="rocket_launch" />,
  'cusd-stablecoin/partners': <HeroIcon name="handshake" />,
  'cusd-stablecoin/reserves-report': <HeroIcon name="description" />,
  'cusd-stablecoin/faqs': <HeroIcon name="help" />,
  'send-safe/passkeys': <HeroIcon name="fingerprint" />,
  'send-safe/wallet-maintenance': <HeroIcon name="build" />,
  'send-safe/safe': <HeroIcon name="shield" />,
  'send-connect/overview': <HeroIcon name="extension" />,
  'pool-party/overview': <HeroIcon name="pool" />,
  'pool-party/liquidity-pairs': <HeroIcon name="water_drop" />,
  'pool-party/faqs': <HeroIcon name="help" />,
  'asset-relayer/overview': <HeroIcon name="compare_arrows" />,
  'asset-relayer/how-to-bridge': <HeroIcon name="route" />,
  'asset-relayer/integration-guide': <HeroIcon name="code" />,
  'send-token/token-emissions': <HeroIcon name="swap_horiz" />,
  'finance/funding-rounds': <HeroIcon name="trending_up" />,
  'finance/revenue': <HeroIcon name="bar_chart" />,
  'finance/business-models': <HeroIcon name="adjust" />,
  'miscellaneous/roadmap': <HeroIcon name="arrow_forward" />,
  'miscellaneous/brand-links-assets': <HeroIcon name="campaign" />,
  'legal/affiliate-marketing-disclaimer': <HeroIcon name="handshake" />,
  'legal/disclaimer': <HeroIcon name="warning" />,
  'legal/prohibited-activities': <HeroIcon name="block" />,
  'legal/terms-of-use': <HeroIcon name="gavel" />,
  'legal/privacy-policy': <HeroIcon name="lock" />,
};

export default function DocsLayout({ children, treeData, headings = [] }) {
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Extract page info from pathname
  const pathParts = pathname.split('/').filter(Boolean);
  const isRoot = pathParts.length === 0;
  const isDocsRoute = pathParts[0] === 'docs';
  const section = isRoot ? 'welcome' : (isDocsRoute ? pathParts[1] : 'welcome');
  const pageParts = isDocsRoute ? pathParts.slice(2) : [];
  const page = pageParts.length ? pageParts.join('/') : null;
  const isSectionLanding = isDocsRoute && pathParts.length === 2;
  const isFeaturePage = section === 'features';
  const effectiveSection = isFeaturePage ? 'send-mobile-apps' : section;
  
  const sectionLabels = {
    'welcome': 'Send Foundation',
    'send-token': 'Send Token',
    'send-mobile-apps': 'Send',
    'send-safe': 'Send Safe',
    'send-connect': 'Send Connect',
    'pool-party': 'Pool Party',
    'asset-relayer': 'Asset Relayer',
    'cusd-stablecoin': 'CUSD Stablecoin',
    'finance': 'Finance',
    'miscellaneous': 'Miscellaneous',
    'legal': 'Legal'
  };

  const pageLabels = {
    'send-overview': 'Overview',
    'problem-statement': 'Problem Statement',
    'mission-vision-values': 'Core Values',
    'team': 'Team',
    'contact': 'Contact'
  };
  
  const sectionLabel = isRoot ? 'Welcome' : (sectionLabels[effectiveSection] || effectiveSection?.replace(/-/g, ' ') || 'Welcome');
  const pageLabel = page ? (pageLabels[page] || page.replace(/-/g, ' ')) : '';
  const currentId = page ? `${section}/${page}` : null;
  const currentSectionItems = (treeData && section && treeData[section]) ? treeData[section] : [];
  const currentItem = currentId ? currentSectionItems.find((it) => it.id === currentId) : null;
  const currentPageTitle = currentItem?.title || pageLabel;
  const effectiveSectionItems = (treeData && effectiveSection && treeData[effectiveSection]) ? treeData[effectiveSection] : [];
  const sectionLandingPath = section ? `/docs/${section}` : null;
  const shouldShowHero = isRoot || isSectionLanding;
  // Short plain line under each section's hero title (brand look: no baked-in banner text).
  const heroSubMap = {
    welcome: 'The foundation behind Send.',
    'send-token': 'SEND, the token behind the Send network.',
    'send-mobile-apps': 'The Send app: move it, track it, save it, invest it.',
    'send-safe': 'A multisig wallet on Canton.',
    'send-connect': 'A browser wallet for Canton apps.',
    'pool-party': 'An AMM on Canton.',
    'asset-relayer': 'The bridge between Base and Canton.',
    'cusd-stablecoin': 'CUSD, a dollar stablecoin on Canton.',
    finance: 'Revenue, business models and funding.',
    miscellaneous: 'Roadmap, brand links and assets.',
    legal: 'Terms, privacy and disclosures.'
  };

  const heroCards = useMemo(() => {
    if (!shouldShowHero) return [];
    if (isRoot) return navigationCards;
    return effectiveSectionItems.map((item) => {
      const titleText = item.title;
      const href = `/docs/${item.id}`;
      const initial = titleText.charAt(0).toUpperCase();
      return {
        id: item.id,
        href,
        title: titleText,
        icon: (
          heroItemIcons[item.id] || (
            <span className="nav-card-initial" aria-hidden="true">
              {initial}
            </span>
          )
        )
      };
    });
  }, [shouldShowHero, isRoot, effectiveSectionItems]);

  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [pathname]);

  return (
    <div className={`docs-shell ${isMobileNavOpen ? 'mobile-nav-open' : ''}`}>
      <SidebarNav
        treeData={treeData}
        isMobileOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />
      {isMobileNavOpen && (
        <button
          type="button"
          className="mobile-nav-overlay"
          aria-label="Close menu"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}
      <div className="content-panel">
        <div className="main-content">
          <div className="mobile-header">
            <SiteHeader />
            <button
              type="button"
              className="mobile-nav-toggle"
              aria-label="Open menu"
              onClick={() => setIsMobileNavOpen(true)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
          {shouldShowHero && (
            <>
              {isRoot ? (
                <WelcomeHero />
              ) : (
                <WelcomeHero title={sectionLabel} sub={heroSubMap[effectiveSection]} photos={false} />
              )}
              {heroCards.length > 0 && (
                <div className={`navigation-grid ${isRoot ? 'grid-2-col' : 'grid-3-col'}`}>
                  {heroCards.map((card) => (
                    <Link
                      key={card.id}
                      href={card.href}
                      className="nav-card"
                    >
                      <div className="nav-card-icon">
                        {card.icon}
                      </div>
                      <div className="nav-card-title">
                        {card.title}
                      </div>
                      <span className="nav-card-arrow" aria-hidden="true">
                        <Image
                          className="nav-card-arrow-icon"
                          src="/img/arrow.svg"
                          alt=""
                          width={10}
                          height={10}
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
          {!shouldShowHero && (
            <>
              <div className="breadcrumb-row">
                {sectionLandingPath ? (
                  <Link
                    href={sectionLandingPath}
                    className="breadcrumb-link breadcrumb-section"
                  >
                    {sectionLabel}
                  </Link>
                ) : (
                  <span className="breadcrumb-link breadcrumb-section">{sectionLabel}</span>
                )}
                {isFeaturePage && (
                  <>
                    <span className="breadcrumb-separator">&gt;</span>
                    <span className="breadcrumb-subsection">Features</span>
                  </>
                )}
                <span className="breadcrumb-separator">&gt;</span>
                <span className="breadcrumb-current">{currentPageTitle}</span>
              </div>
              <div className="divider"></div>
            </>
          )}
          {!shouldShowHero && (
            <div className={`article-layout${headings.length ? ' has-toc' : ''}`}>
              <div className="article-container">
                {children}
              </div>
              {headings.length > 0 && (
                <aside className="article-toc" aria-label="On this page">
                  <ul className="toc-list">
                    {headings.map((heading) => (
                      <li
                        key={heading.id}
                        className={`toc-item toc-item-depth-${heading.level}`}
                      >
                        <a href={`#${heading.id}`}>{heading.text}</a>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
