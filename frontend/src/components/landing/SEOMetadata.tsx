import { useEffect } from 'react';

const TITLE = 'Hop — Modern Link Shortener';
const DESCRIPTION =
  'Shorten links, track clicks in real-time, and grow your audience with Hop — the modern link shortener with analytics, QR codes, and API access.';
const SITE_URL = 'https://hop.link';

export const SEOMetadata: React.FC = () => {
  useEffect(() => {
    document.title = TITLE;

    const setMeta = (attr: string, key: string, content: string): void => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Standard meta
    setMeta('name', 'description', DESCRIPTION);

    // OpenGraph
    setMeta('property', 'og:title', TITLE);
    setMeta('property', 'og:description', DESCRIPTION);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:url', SITE_URL);

    // Twitter Card
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', TITLE);
    setMeta('name', 'twitter:description', DESCRIPTION);

    // JSON-LD structured data
    const jsonLdId = 'hop-jsonld';
    let script = document.getElementById(jsonLdId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = jsonLdId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Hop',
      applicationCategory: 'WebApplication',
      operatingSystem: 'All',
      description: DESCRIPTION,
      url: SITE_URL,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });

    return () => {
      // Cleanup JSON-LD on unmount
      const el = document.getElementById(jsonLdId);
      if (el) el.remove();
    };
  }, []);

  return null;
};
