import { useEffect } from 'react';

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://trizendialog.extrahand.in'
).replace(/\/$/, '');

type SeoProps = {
  title: string;
  description: string;
  path: string;
  structuredData?: Record<string, unknown>;
  noindex?: boolean;
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

export function Seo({
  title,
  description,
  path,
  structuredData,
  noindex = false,
}: SeoProps) {
  useEffect(() => {
    const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path}`;

    document.title = title;
    setCanonical(canonicalUrl);
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'Trizen Dialog');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', `${SITE_URL}/trizen-dialog-logo.webp`);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', `${SITE_URL}/trizen-dialog-logo.webp`);

    let jsonLd = document.head.querySelector<HTMLScriptElement>('script[data-seo-jsonld="true"]');
    if (structuredData) {
      if (!jsonLd) {
        jsonLd = document.createElement('script');
        jsonLd.type = 'application/ld+json';
        jsonLd.dataset.seoJsonld = 'true';
        document.head.appendChild(jsonLd);
      }
      jsonLd.textContent = JSON.stringify(structuredData);
    } else if (jsonLd) {
      jsonLd.remove();
    }

    return () => {
      // Metadata for the next route is replaced by the next Seo component.
    };
  }, [title, description, path, structuredData, noindex]);

  return null;
}
