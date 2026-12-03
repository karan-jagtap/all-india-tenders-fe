import { NavigationTab } from '../types/enums';
import type { SeoMetadata } from '../types/seo';

const envSiteUrl = import.meta.env.VITE_SITE_URL?.trim();
export const SITE_BASE_URL = (
  envSiteUrl ||
  (typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://all-india-tenders-fe.netlify.app')
).replace(/\/+$/, '');

export const TAB_ROUTE_PATHS: Record<NavigationTab, string> = {
  [NavigationTab.HOME]: '/',
  [NavigationTab.CURRENT]: '/tenders',
  [NavigationTab.ACCEPTED]: '/awarded-tenders',
  [NavigationTab.BIDDERS]: '/contractors',
  [NavigationTab.SIGN_IN]: '/sign-in',
};

export const PORTAL_SLUG_ALIASES: Record<string, string> = {
  cppp: 'Central CPPP (eprocure.gov.in)',
  gem: 'Government e-Marketplace (gem.gov.in)',
  mahatenders: 'MahaTenders (mahatenders.gov.in)',
  ireps: 'IREPS Railways (ireps.gov.in)',
  cpwd: 'CPWD TenderWizard (tenderwizard.com/CPWD)',
};

export const DEFAULT_SEO_BY_TAB: Record<NavigationTab, SeoMetadata> = {
  [NavigationTab.HOME]: {
    title: 'All India Tenders — Live Government Tenders, eProcure, GeM & State Tenders India',
    description:
      'Search 140,000+ live Indian government tenders and 224,000+ awarded bid archives across CPPP (eprocure.gov.in), GeM, MahaTenders, IREPS Railways, CPWD, and 28+ state portals.',
    canonicalPath: '/',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  [NavigationTab.CURRENT]: {
    title: 'Live Government Tenders India — Active eProcure, GeM & State Tenders | All India Tenders',
    description:
      'Browse active Indian government tenders with NIT details, PQC eligibility, MSME EMD exemptions, and downloadable SBD/BOQ PDFs across Central and State procurement portals.',
    canonicalPath: '/tenders',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  [NavigationTab.ACCEPTED]: {
    title: 'Awarded Government Tenders Archive India (2010–2026) | All India Tenders',
    description:
      'Explore 224,000+ historical awarded government contracts in India with winning bidder quotes, discount percentages, 3-cover evaluations, and Letter of Acceptance (LOA) dossiers.',
    canonicalPath: '/awarded-tenders',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  },
  [NavigationTab.BIDDERS]: {
    title: 'Registered Government Contractors & Bidders Directory | All India Tenders',
    description:
      'Directory of verified Indian EPC contractors with audited financial turnovers, credit ratings, solvency ratios, and public contract win histories.',
    canonicalPath: '/contractors',
    robots: 'noindex, follow',
  },
  [NavigationTab.SIGN_IN]: {
    title: 'Sign In | All India Tenders',
    description: 'Sign in to All India Tenders to access contractor intelligence and live procurement sync.',
    canonicalPath: '/sign-in',
    robots: 'noindex, nofollow',
  },
};
