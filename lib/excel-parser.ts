import * as XLSX from "xlsx";
import type { ParsedPlan, ParsedSubject, ParsedSession } from "@/types";

interface SubjectColumn {
  colIndex: number;
  name: string;
  color: string;
  checkPortugues?: boolean;
}

const SUBJECT_COLUMNS: SubjectColumn[] = [
  { colIndex: 1, name: "Bíblia e Cosmovisão", color: "#FAC775" },
  { colIndex: 2, name: "Linguagem (Inglês)", color: "#85B7EB", checkPortugues: true },
  { colIndex: 3, name: "Matemática (Trilha AoPS)", color: "#7EC87E" },
  { colIndex: 4, name: "Ciências (Trilha STEM)", color: "#F0997B" },
  { colIndex: 5, name: "História", color: "#E48BB5" },
  { colIndex: 6, name: "Programação / CS", color: "#9B93E8" },
];

// Exact label → grade/year mapping. Keys are NFC-normalised and trimmed.
const GRADE_LABEL_MAP: Record<string, { grade: number; school_year: number }> = {
  "Pré-escola\n0–2 anos":              { grade: 0,  school_year: 2025 },
  "Pré-escola\n3–4 anos":              { grade: 0,  school_year: 2028 },
  "Pré-escola\n5 anos (Kindergarten)": { grade: 0,  school_year: 2030 },
  "1ª série\n6 anos":                  { grade: 1,  school_year: 2032 },
  "2ª série\n7 anos":                  { grade: 2,  school_year: 2033 },
  "3ª série\n8 anos":                  { grade: 3,  school_year: 2034 },
  "4ª série\n9 anos":                  { grade: 4,  school_year: 2035 },
  "5ª série\n10 anos":                 { grade: 5,  school_year: 2036 },
  "6ª série\n11 anos":                 { grade: 6,  school_year: 2037 },
  "7ª série\n12 anos":                 { grade: 7,  school_year: 2038 },
  "8ª série\n13 anos":                 { grade: 8,  school_year: 2039 },
  "9ª série\n14 anos":                 { grade: 9,  school_year: 2040 },
  "10ª série\n15 anos":                { grade: 10, school_year: 2041 },
  "11ª série\n16 anos":                { grade: 11, school_year: 2042 },
  "12ª série\n17 anos":                { grade: 12, school_year: 2043 },
};

function parseGradeCell(rawCell: unknown): { grade: number; school_year: number } | null {
  if (!rawCell) return null;
  const key = String(rawCell).trim().normalize("NFC");
  return GRADE_LABEL_MAP[key] ?? null;
}

function getPhase(grade: number): "infantil" | "fundamental" | "medio" {
  if (grade === 0) return "infantil";
  if (grade <= 9) return "fundamental";
  return "medio";
}

function getDefaultSessions(grade: number): ParsedSession[] {
  if (grade <= 2) {
    return [0, 2, 4].map((day) => ({ day_of_week: day, time_slot: "8h", duration_min: 15 }));
  }
  if (grade <= 5) {
    return [0, 1, 2, 3, 4].map((day) => ({ day_of_week: day, time_slot: "8h", duration_min: 25 }));
  }
  if (grade <= 8) {
    return [0, 1, 2, 3, 4].map((day) => ({ day_of_week: day, time_slot: "8h", duration_min: 45 }));
  }
  return [0, 1, 2, 3, 4].map((day) => ({ day_of_week: day, time_slot: "8h", duration_min: 60 }));
}

function extractPortugueseContent(text: string): string | null {
  const lines = text.split(/\n/);
  const ptLines = lines.filter((l) =>
    /khan academy portugu[êe]s|multiversos/i.test(l),
  );
  return ptLines.length > 0 ? ptLines.join("\n").trim() : null;
}

export async function parseExcelFile(file: File): Promise<ParsedPlan[]> {
  const data = new Uint8Array(await file.arrayBuffer());
  const workbook = XLSX.read(data, { type: "array" });

  const sheetName =
    workbook.SheetNames.find((n) =>
      /curr[íi]culo|curriculo|curriculum/i.test(n),
    ) ?? workbook.SheetNames[0];

  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: "",
  });

  const plans: ParsedPlan[] = [];

  // Excel rows 4–18 (1-indexed) = array indices 3–17 (0-indexed).
  // Row 19 ("TOTAL ESTIMADO…") and beyond are always ignored.
  for (let i = 3; i <= 17; i++) {
    const row = rows[i];
    if (!Array.isArray(row)) continue;

    const parsed = parseGradeCell(row[0]);
    if (!parsed) {
      console.warn(`excel-parser: unrecognised grade label at row ${i + 1}:`, row[0]);
      continue;
    }

    const { grade, school_year } = parsed;
    const phase = getPhase(grade);
    const sessions = getDefaultSessions(grade);

    const subjects: ParsedSubject[] = [];

    for (const col of SUBJECT_COLUMNS) {
      const materials = row[col.colIndex] ? String(row[col.colIndex]).trim() : "";
      if (!materials) continue;

      subjects.push({ name: col.name, color: col.color, materials, sessions });

      // Check for embedded Portuguese content in the Linguagem column
      if (col.checkPortugues) {
        const ptContent = extractPortugueseContent(materials);
        if (ptContent) {
          subjects.push({
            name: "Português",
            color: "#C4C0B5",
            materials: ptContent,
            sessions,
          });
        }
      }
    }

    if (subjects.length > 0) {
      plans.push({ grade, school_year, phase, subjects });
    }
  }

  return plans;
}
