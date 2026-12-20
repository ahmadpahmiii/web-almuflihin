export interface PendidikanMediaSlot {
  shotId: string;
  aspectRatio: string;
  subject: string;
  alt: string;
  imageUrl?: string;
  objectPosition?: string;
}

export interface TmiStage {
  id: string;
  level: string;
  duration: string;
  equivalent: string;
  entryRequirement: string;
  focus: string;
  highlights: string[];
}

export type ProgramCategory =
  | "Al-Qur'an & Ibadah"
  | "Bahasa & Akademik TMI"
  | "Kepemimpinan & Karakter"
  | "Keterampilan & Pengembangan";

export interface FeaturedProgram {
  id: string;
  number: number;
  title: string;
  category: ProgramCategory;
  summary: string;
}

export type ExtracurricularCategory =
  "Kepramukaan & Beladiri" | "Seni & Bahasa" | "Olahraga" | "Keilmuan & Sosial";

export interface ExtracurricularItem {
  id: string;
  name: string;
  category: ExtracurricularCategory;
  schedule: string;
  description: string;
}

export type SchedulePeriod =
  "Pagi & Ibadah" | "Akademik & Siang" | "Sore & Malam";

export interface DailyScheduleItem {
  time: string;
  activity: string;
  period: SchedulePeriod;
  note?: string;
}

export interface BentoPillar {
  id: string;
  tabLabel?: string;
  metaLabel?: string;
  watermark?: string;
  surfaceTint?: string;
  title: string;
  description: string;
  highlight: string;
  highlights?: string[];
  media?: PendidikanMediaSlot;
}

export interface PendidikanData {
  overviewTitle: string;
  overviewSummary: string;
  headerMedia: PendidikanMediaSlot;
  stages: TmiStage[];
  bentoPillars: BentoPillar[];
  featuredPrograms: FeaturedProgram[];
  extracurriculars: ExtracurricularItem[];
  dailySchedule: DailyScheduleItem[];
}
