export type SocialPlatform =
  "instagram" | "youtube" | "tiktok" | "facebook" | "whatsapp";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface KontakData {
  institutionName: string;
  address: string;
  postalCode: string;
  officeHours: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectUrl: string;
  socialLinks: SocialLink[];
  faqs: FaqItem[];
}
