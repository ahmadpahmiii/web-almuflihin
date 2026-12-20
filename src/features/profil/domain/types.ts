export interface MediaSlot {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface StatItem {
  label: string;
  value: string;
  unit?: string;
}

export interface WalkthroughHotspot {
  label: string;
  u: number;
  v: number;
  inTime: number;
  outTime: number;
}

export interface WalkthroughChapter {
  id: string;
  sceneNumber: string;
  timeLabel: string;
  title: string;
  description: string;
  highlights: string[];
  media: MediaSlot;
  hotspots?: WalkthroughHotspot[];
  transitionClipUrl?: string;
}

export interface PancaJiwaItem {
  title: string;
  description: string;
}

export interface MottoItem {
  idTitle: string;
  enSubtitle: string;
  description: string;
}

export interface LeadershipMember {
  name: string;
  role: string;
  bio: string;
  media: MediaSlot;
}

export interface FacilityItem {
  id: string;
  name: string;
  description: string;
  media: MediaSlot;
}

export interface AnnouncementConfig {
  isActive: boolean;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
  expiresAt?: string;
}

export interface ProfilPesantren {
  institutionName: string;
  arabicName: string;
  arabicGreeting: string;
  tagline: string;
  shortSummary: string;
  foundedYear: number;
  heroMedia: MediaSlot;
  courtyardHotspots?: WalkthroughHotspot[];
  stats: StatItem[];
  walkthroughTitle: string;
  walkthroughSubtitle: string;
  walkthroughChapters: WalkthroughChapter[];
  historyTitle: string;
  historyParagraphs: string[];
  historyMedia: MediaSlot;
  vision: string;
  missions: string[];
  pancaJiwa: PancaJiwaItem[];
  mottos: MottoItem[];
  leadership: LeadershipMember[];
  facilities: FacilityItem[];
}
