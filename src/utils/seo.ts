import { NavigationTab } from '../types/enums';
import type { ParsedAppRoute, SeoMetadata } from '../types/seo';
import {
  SITE_BASE_URL,
  PORTAL_SLUG_ALIASES,
  DEFAULT_SEO_BY_TAB,
} from '../constants/seo';
import { ALL_CANONICAL_STATES, ALL_CANONICAL_CATEGORIES } from '../constants/masterFilters';
import { ALL_STATUTORY_PORTAL_SOURCES, REAL_PORTAL_SOURCES } from '../constants/portalSources';

export function slugifySeo(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatSlugTitle(slug: string): string {
  return decodeURIComponent(slug)
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function resolveStateFromSlug(slug: string): string {
  const normalized = slugifySeo(decodeURIComponent(slug));
  const match = ALL_CANONICAL_STATES.find((s) => slugifySeo(s) === normalized);
  return match || formatSlugTitle(slug);
}

export function resolveCategoryFromSlug(slug: string): string {
  const normalized = slugifySeo(decodeURIComponent(slug));
  const match = ALL_CANONICAL_CATEGORIES.find((c) => slugifySeo(c) === normalized);
  return match || formatSlugTitle(slug);
}

export function resolvePortalFromSlug(slug: string): string {
  const normalized = slugifySeo(decodeURIComponent(slug));
  if (PORTAL_SLUG_ALIASES[normalized]) {
    return PORTAL_SLUG_ALIASES[normalized];
  }
  const byId = REAL_PORTAL_SOURCES.find((p) => slugifySeo(p.id) === normalized);
  if (byId) return byId.name;

  const byName = ALL_STATUTORY_PORTAL_SOURCES.find(
    (name) => slugifySeo(name) === normalized || slugifySeo(name).includes(normalized)
  );
  return byName || formatSlugTitle(slug);
}

export function parseAppLocation(pathname: string, search: string): ParsedAppRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const tabParam = params.get('tab')?.toLowerCase();
  const searchParam = params.get('search')?.trim() || undefined;
  const segments = cleanPath.split('/').filter(Boolean);

  if (tabParam === 'sign-in' || tabParam === 'login' || cleanPath === '/sign-in') {
    return { tab: NavigationTab.SIGN_IN };
  }
  if (cleanPath === '/awarded-tenders' || tabParam === 'accepted') {
    return { tab: NavigationTab.ACCEPTED, searchQuery: searchParam };
  }
  if (cleanPath === '/contractors' || tabParam === 'bidders') {
    return { tab: NavigationTab.BIDDERS, searchQuery: searchParam };
  }
  if (segments[0] === 'state' && segments[1]) {
    return { tab: NavigationTab.CURRENT, stateSlug: segments[1], searchQuery: searchParam };
  }
  if (segments[0] === 'portal' && segments[1]) {
    return { tab: NavigationTab.CURRENT, portalSlug: segments[1], searchQuery: searchParam };
  }
  if (segments[0] === 'category' && segments[1]) {
    return { tab: NavigationTab.CURRENT, categorySlug: segments[1], searchQuery: searchParam };
  }
  if (segments[0] === 'tender' && segments[1]) {
    return { tab: NavigationTab.CURRENT, tenderId: decodeURIComponent(segments.slice(1).join('/')) };
  }
  if (cleanPath === '/tenders' || tabParam === 'current' || Boolean(searchParam)) {
    return { tab: NavigationTab.CURRENT, searchQuery: searchParam };
  }
  return { tab: NavigationTab.HOME };
}

export function buildRouteSeoMetadata(route: ParsedAppRoute): SeoMetadata {
  if (route.tab === NavigationTab.CURRENT) {
    if (route.stateSlug) {
      const stateName = resolveStateFromSlug(route.stateSlug);
      return {
        title: `${stateName} Government Tenders — Live ${stateName} eProcurement Notices | All India Tenders`,
        description: `Search latest active government tenders in ${stateName}, India. View NIT notices, estimated costs, EMD waivers, PQC requirements, and download official SBD/BOQ PDFs.`,
        canonicalPath: `/state/${route.stateSlug}`,
        robots: route.searchQuery ? 'noindex, follow' : 'index, follow',
      };
    }
    if (route.portalSlug) {
      const portalName = resolvePortalFromSlug(route.portalSlug);
      return {
        title: `${portalName} Live Tenders | All India Tenders`,
        description: `Browse real-time tenders published on ${portalName} with NIT numbers, closing dates, PQC criteria, and SBD document downloads.`,
        canonicalPath: `/portal/${route.portalSlug}`,
        robots: route.searchQuery ? 'noindex, follow' : 'index, follow',
      };
    }
    if (route.categorySlug) {
      const categoryName = resolveCategoryFromSlug(route.categorySlug);
      return {
        title: `${categoryName} Tenders in India — Live Procurement Notices | All India Tenders`,
        description: `Discover live ${categoryName} government tenders across Central and State portals in India.`,
        canonicalPath: `/category/${route.categorySlug}`,
        robots: route.searchQuery ? 'noindex, follow' : 'index, follow',
      };
    }
    if (route.searchQuery) {
      return {
        ...DEFAULT_SEO_BY_TAB[NavigationTab.CURRENT],
        title: `Search "${route.searchQuery}" Tenders | All India Tenders`,
        robots: 'noindex, follow',
      };
    }
  }
  return DEFAULT_SEO_BY_TAB[route.tab];
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyDocumentSeo(meta: SeoMetadata): void {
  document.title = meta.title;
  const canonicalUrl = `${SITE_BASE_URL}${meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`}`;

  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);

  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);
}
