import { z } from "zod";

z.config({ jitless: true });

export const PSB_GENDERS = ["Putra", "Putri"] as const;

export const PSB_EDUCATION_LEVELS = [
  "SMP / Kelas 1 TMI (Lulusan SD/MI)",
  "MA / Kelas 4 TMI (Lulusan SMP/MTs)",
] as const;

export const psbFormSchema = z.object({
  studentName: z
    .string()
    .trim()
    .min(3, "Nama lengkap calon santri minimal 3 karakter.")
    .max(80, "Nama lengkap calon santri maksimal 80 karakter."),
  gender: z.enum(PSB_GENDERS, {
    error: "Pilih jenis kelamin calon santri.",
  }),
  educationLevel: z.enum(PSB_EDUCATION_LEVELS, {
    error: "Pilih jenjang pendidikan tujuan.",
  }),
  originSchool: z
    .string()
    .trim()
    .min(3, "Asal sekolah minimal 3 karakter.")
    .max(100, "Asal sekolah maksimal 100 karakter."),
  city: z
    .string()
    .trim()
    .min(2, "Kota atau kabupaten asal minimal 2 karakter.")
    .max(60, "Kota atau kabupaten asal maksimal 60 karakter."),
  guardianName: z
    .string()
    .trim()
    .min(3, "Nama orang tua atau wali minimal 3 karakter.")
    .max(80, "Nama orang tua atau wali maksimal 80 karakter."),
});

export type PsbFormValues = z.infer<typeof psbFormSchema>;
