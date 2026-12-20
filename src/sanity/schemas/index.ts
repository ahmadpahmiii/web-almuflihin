import type { SchemaTypeDefinition } from "sanity";
import { agendaType } from "./agenda";
import { galeriType } from "./galeri";
import { mediaSlotType, walkthroughHotspotType } from "./mediaSlot";
import { pengaturanPsbType } from "./pengaturanPsb";
import { pengumumanType } from "./pengumuman";
import { prestasiType } from "./prestasi";
import { profilPesantrenType } from "./profilPesantren";
import { wartaType } from "./warta";

export const schemaTypes: SchemaTypeDefinition[] = [
  mediaSlotType,
  walkthroughHotspotType,
  profilPesantrenType,
  pengumumanType,
  pengaturanPsbType,
  wartaType,
  agendaType,
  prestasiType,
  galeriType,
];
