import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getGradeLabel(grade: number): string {
  if (grade === 0) return "Pré-escola";
  if (grade <= 5) return `${grade}º ano · Fund. I`;
  if (grade <= 9) return `${grade}º ano · Fund. II`;
  return `${grade - 9}º ano · Médio`;
}

export function getPhaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    infantil: "Educação Infantil",
    fundamental: "Ensino Fundamental",
    medio: "Ensino Médio",
  };
  return labels[phase] ?? phase;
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
