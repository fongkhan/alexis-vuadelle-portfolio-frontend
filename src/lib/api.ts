import type { Lang } from './i18n';

const API_URL = import.meta.env.PAYLOAD_API_URL || 'http://localhost:3000/api';
export const CMS_URL = API_URL.replace(/\/api$/, '');

export interface MediaSize {
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface MediaItem {
  id?: string | number;
  url?: string | null;
  alt?: string | null;
  sizes?: {
    thumbnail?: MediaSize;
    card?: MediaSize;
    hero?: MediaSize;
    square?: MediaSize;
  };
}

export interface Project {
  id: string | number;
  title: string;
  slug: string;
  type?: 'project' | 'mission' | null;
  client?: string | null;
  role?: string | null;
  period?: string | null;
  featured?: boolean | null;
  hidden?: boolean | null;
  gallery?: MediaItem[] | null;
  summary?: string | null;
  order?: number | null;
  featuredImage?: MediaItem | null;
  imageDisplayMode?: 'cover' | 'contain';
  techStack?: { technology: string }[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  content?: any;
  meta?: {
    title?: string | null;
    description?: string | null;
    image?: MediaItem | null;
  };
}

export interface ProfileData {
  name?: string;
  jobTitle?: string | null;
  location?: string | null;
  email?: string;
  githubLink?: string;
  linkedinLink?: string;
  youtubeLink?: string;
  twitchLink?: string;
  cvFile?: MediaItem | null;
  cvFileEn?: MediaItem | null;
  skillsFile?: MediaItem | null;
}

export interface HomePageData {
  heroHeadline?: string;
  heroDescription?: string;
  showAvailabilityBadge?: boolean | null;
  availabilityBadge?: string | null;
  contactTitle?: string | null;
  contactText?: string | null;
  profilePicture?: MediaItem | null;
  favicon?: MediaItem | null;
  logo?: MediaItem | null;
  navLinks?: { label: string; labelEn?: string | null; url: string }[] | null;
  projectsTitle?: string;
  projectsSubtitle?: string;
  siteBackgroundImage?: MediaItem | null;
  siteEnableParallax?: boolean;
  siteParallaxRate?: number;
  siteBackgroundOverlayOpacity?: number;
  animationPreset?: 'dynamic' | 'smooth' | 'playful' | 'minimal';
  enableCardTilt?: boolean;
  enableScrollProgress?: boolean;
  meta?: {
    title?: string | null;
    description?: string | null;
    image?: MediaItem | null;
  };
}

export interface AboutPageData {
  title?: string;
  subtitle?: string;
  content?: any;
  backgroundImage?: MediaItem | null;
  enableParallax?: boolean;
  parallaxRate?: number;
  backgroundOverlayOpacity?: number;
}

/** Texte du badge de disponibilité (null = masqué), partagé par le Hero et le footer. */
export function availabilityBadge(homePage: HomePageData | null, fallback: string): string | null {
  if (homePage?.showAvailabilityBadge === false) return null;
  return homePage?.availabilityBadge || fallback;
}

/** Props communes passées au Layout, dérivées de la Home Page. */
export function layoutPropsFromHome(homePage: HomePageData | null) {
  return {
    favicon: getMediaUrl(homePage?.favicon),
    backgroundImage: getMediaUrl(homePage?.siteBackgroundImage, 'hero'),
    enableParallax: homePage?.siteEnableParallax ?? false,
    parallaxRate: homePage?.siteParallaxRate ?? 20,
    overlayOpacity: homePage?.siteBackgroundOverlayOpacity ?? 80,
    animationPreset: homePage?.animationPreset ?? 'dynamic',
    enableCardTilt: homePage?.enableCardTilt ?? true,
    enableScrollProgress: homePage?.enableScrollProgress ?? true,
  } as const;
}

/**
 * Resolves a Payload Media object to a full URL, preferring the requested responsive size when available.
 */
export function getMediaUrl(
  media?: MediaItem | null,
  preferredSize?: 'thumbnail' | 'card' | 'hero' | 'square',
): string | null {
  if (!media?.url) return null;
  const relativeUrl =
    (preferredSize && media.sizes?.[preferredSize]?.url) || media.url;
  return relativeUrl.startsWith('http') ? relativeUrl : `${CMS_URL}${relativeUrl}`;
}

// In-memory cache to deduplicate identical API requests across pages during static builds
const requestCache = new Map<string, Promise<any>>();

async function fetchFromCMS<T>(endpoint: string, fallback: T): Promise<T> {
  const isDev = import.meta.env.DEV;
  if (!isDev && requestCache.has(endpoint)) {
    return requestCache.get(endpoint) as Promise<T>;
  }

  const promise = (async () => {
    try {
      const res = await fetch(`${API_URL}${endpoint}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (e) {
      // En build de prod, on échoue plutôt que de déployer un site vide :
      // build_astro.sh ne publie alors rien et l'ancienne version reste en ligne.
      if (!isDev && import.meta.env.ALLOW_EMPTY_CMS !== 'true') {
        throw new Error(`CMS injoignable (${API_URL}${endpoint}) : ${String(e)}`);
      }
      console.error(`Failed to fetch ${endpoint}`, e);
      return fallback;
    }
  })();

  if (!isDev) {
    requestCache.set(endpoint, promise);
  }
  return promise;
}

export async function fetchProjects(): Promise<Project[]> {
  const data = await fetchFromCMS<{ docs?: Project[] }>(
    '/projects?depth=1&sort=order&limit=0',
    { docs: [] },
  );
  // Projets masqués exclus (pas de page générée) ; mis en avant d'abord, sinon ordre du CMS
  return (data.docs || [])
    .filter((p) => !p.hidden)
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}

export async function fetchProfile(): Promise<ProfileData | null> {
  return fetchFromCMS<ProfileData | null>('/globals/profile?depth=1', null);
}

export async function fetchHomePage(): Promise<HomePageData | null> {
  return fetchFromCMS<HomePageData | null>('/globals/home-page?depth=1', null);
}

export async function fetchAboutPage(): Promise<AboutPageData | null> {
  return fetchFromCMS<AboutPageData | null>('/globals/about-page?depth=1', null);
}

const hasContent = (v: unknown): boolean => {
  if (typeof v === 'string') return v.trim() !== '';
  if (v && typeof v === 'object' && 'root' in v) {
    // Rich text Lexical : vide s'il n'a aucun texte
    return /"text":"\s*[^"\s]/.test(JSON.stringify(v));
  }
  // Fichiers (ex. cvFileEn) et autres valeurs : ce ne sont pas des traductions
  return false;
};

/** En anglais, remplace chaque champ `x` par `xEn` quand celui-ci est rempli. */
export function localize<T extends object | null>(doc: T, lang: Lang): T {
  if (!doc || lang === 'fr') return doc;
  const out: Record<string, unknown> = { ...doc };
  for (const [key, value] of Object.entries(doc)) {
    if (key.endsWith('En') && key.length > 2 && hasContent(value)) out[key.slice(0, -2)] = value;
  }
  return out as T;
}
