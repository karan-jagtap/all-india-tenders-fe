import type { NavigationTab } from './enums';

export interface SeoMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
}

export interface ParsedAppRoute {
  tab: NavigationTab;
  stateSlug?: string;
  portalSlug?: string;
  categorySlug?: string;
  searchQuery?: string;
  tenderId?: string;
}
