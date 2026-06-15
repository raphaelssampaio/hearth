import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getGradeLabel(grade: number, schoolYear?: number): string {
  if (grade === 0) {
    if (schoolYear === 2025) return "Pré-escola · 0–2 anos";
    if (schoolYear === 2028) return "Pré-escola · 3–4 anos";
    if (schoolYear === 2030) return "Kindergarten · 5 anos";
    return "Pré-escola";
  }
  return `${grade}ª série`;
}

export function getPhaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    infantil: "Educação Infantil",
    fundamental: "Ensino Fundamental",
    medio: "Ensino Médio",
  };
  return labels[phase] ?? phase;
}

export function getWeekRange(date: Date): { start: Date; end: Date } {
  const start = new Date(date);
  const day = start.getDay(); // 0=Sun … 6=Sat
  start.setDate(start.getDate() + (day === 0 ? -6 : 1 - day));
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 4); // Friday
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function getAgeFromBirthDate(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}
