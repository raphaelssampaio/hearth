"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";
import {
  IconTrendingUp,
  IconTrendingDown,
  IconMinus,
} from "@tabler/icons-react";
import type { Assessment, Subject } from "@/types";

function avgGrade(assessments: Assessment[]): number | null {
  const graded = assessments.filter((a) => a.grade != null);
  if (!graded.length) return null;
  return graded.reduce((sum, a) => sum + (a.grade ?? 0), 0) / graded.length;
}

function gradeTextColor(grade: number | null): string {
  if (grade == null) return "text-stone-400";
  if (grade >= 9) return "text-emerald-600 dark:text-emerald-400";
  if (grade >= 7) return "text-green-600 dark:text-green-400";
  if (grade >= 5) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

interface SubjectGradeCardProps {
  subject: Subject;
  assessments: Assessment[];
}

export function SubjectGradeCard({ subject, assessments }: SubjectGradeCardProps) {
  const sorted = [...assessments]
    .filter((a) => a.grade != null)
    .sort((a, b) => a.date.localeCompare(b.date));

  const avg = avgGrade(assessments);
  const last = sorted[sorted.length - 1];
  const secondLast = sorted[sorted.length - 2];

  let trend: "up" | "down" | "neutral" = "neutral";
  if (last && secondLast) {
    const diff = (last.grade ?? 0) - (secondLast.grade ?? 0);
    if (diff > 0) trend = "up";
    else if (diff < 0) trend = "down";
  }

  const sparkData = sorted.map((a) => ({ v: a.grade }));

  const lastDateStr = last?.date
    ? new Date(last.date + "T12:00:00").toLocaleDateString("pt-BR")
    : null;

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-3 h-3 rounded-full shrink-0"
          style={{ backgroundColor: subject.color }}
        />
        <span className="text-sm font-medium text-stone-700 dark:text-stone-200 truncate flex-1">
          {subject.name}
        </span>
        <div className="shrink-0">
          {trend === "up" && (
            <IconTrendingUp size={16} className="text-green-500" />
          )}
          {trend === "down" && (
            <IconTrendingDown size={16} className="text-red-500" />
          )}
          {trend === "neutral" && (
            <IconMinus size={16} className="text-stone-300 dark:text-stone-600" />
          )}
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <span className={`text-3xl font-bold leading-none ${gradeTextColor(avg)}`}>
            {avg != null ? avg.toFixed(1) : "—"}
          </span>
          {lastDateStr && (
            <p className="text-xs text-stone-400 mt-1.5">Última: {lastDateStr}</p>
          )}
          {!lastDateStr && sorted.length === 0 && (
            <p className="text-xs text-stone-400 mt-1.5">Sem avaliações</p>
          )}
        </div>

        {sparkData.length > 1 && (
          <div className="w-20 h-10 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke={subject.color}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
