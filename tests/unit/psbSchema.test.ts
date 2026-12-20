import { describe, expect, it } from "vitest";
import {
  PSB_EDUCATION_LEVELS,
  PSB_GENDERS,
  psbFormSchema,
} from "@/features/psb/domain/psbSchema";

const validPayload = {
  studentName: "Muhammad Rayhan Pratama",
  gender: PSB_GENDERS[0],
  educationLevel: PSB_EDUCATION_LEVELS[0],
  originSchool: "SDN 1 Gebang Ilir",
  city: "Kabupaten Cirebon",
  guardianName: "H. Abdullah Karim",
};

describe("psbFormSchema", () => {
  it("contains strictly 6 fields and excludes NIK", () => {
    const keys = Object.keys(psbFormSchema.shape);
    expect(keys).toHaveLength(6);
    expect(keys).not.toContain("nik");
    expect(keys.sort()).toEqual([
      "city",
      "educationLevel",
      "gender",
      "guardianName",
      "originSchool",
      "studentName",
    ]);
  });

  it("accepts a valid 6-field registration payload and trims whitespace", () => {
    const result = psbFormSchema.safeParse({
      ...validPayload,
      studentName: "  Muhammad Rayhan Pratama  ",
      city: "  Cirebon  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.studentName).toBe("Muhammad Rayhan Pratama");
      expect(result.data.city).toBe("Cirebon");
    }
  });

  it("rejects missing or too-short text fields", () => {
    const result = psbFormSchema.safeParse({
      studentName: "Ab",
      gender: "Putra",
      educationLevel: PSB_EDUCATION_LEVELS[0],
      originSchool: "SD",
      city: "C",
      guardianName: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errorFields = result.error.issues.map((issue) => issue.path[0]);
      expect(errorFields).toContain("studentName");
      expect(errorFields).toContain("originSchool");
      expect(errorFields).toContain("city");
      expect(errorFields).toContain("guardianName");
    }
  });

  it("rejects invalid gender and education level enums", () => {
    const result = psbFormSchema.safeParse({
      ...validPayload,
      gender: "Lainnya",
      educationLevel: "SD / Kelas 1",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errorFields = result.error.issues.map((issue) => issue.path[0]);
      expect(errorFields).toContain("gender");
      expect(errorFields).toContain("educationLevel");
    }
  });

  it("rejects overly long values beyond schema maximums", () => {
    const result = psbFormSchema.safeParse({
      ...validPayload,
      studentName: "A".repeat(81),
      originSchool: "B".repeat(101),
      city: "C".repeat(61),
      guardianName: "D".repeat(81),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toHaveLength(4);
    }
  });
});
