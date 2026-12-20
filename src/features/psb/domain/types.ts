export type WaveStatus = "Akan Datang" | "Dibuka" | "Ditutup";

export interface PsbWave {
  id: string;
  name: string;
  dateRangeLabel: string;
  startDate: string;
  endDate: string;
  status: WaveStatus;
  note: string;
}

export interface PsbFeeItem {
  label: string;
  amount: string;
  note: string;
}

export interface PsbBrochureMedia {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface PsbConfig {
  academicYear: string;
  isOpen: boolean;
  statusBadgeText: string;
  summary: string;
  waves: PsbWave[];
  registrationFeeText: string;
  feeBreakdown: PsbFeeItem[];
  requirements: string[];
  brochureHighlights: string[];
  brochurePdfUrl?: string;
  brochurePdfLabel: string;
  brochurePngUrl?: string;
  brochurePngLabel: string;
  brochureMedia: PsbBrochureMedia;
  panitiaWhatsapp: string;
  panitiaDisplayPhone: string;
  panitiaLabel: string;
}
