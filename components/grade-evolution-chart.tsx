"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { IconChartLine } from "@tabler/icons-react";
import type { Assessment } from "@/types";

interface SubjectMeta {
  name: string;
  color: string;
  count: number;
}

interface GradeEvolutionChartProps {
  assessments: Assessment[];
}

function CustomTooltip({
  active,
  payload,
  label,
  subjectMap,
}: {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
  subjectMap: Map<string, SubjectMeta>;
}) {
  if (!active || !payload?.length || !label) return null;
  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg shadow-sm p-2.5 text-xs">
      <p className="text-stone-500 dark:text-stone-400 mb-1.5">
        {new Date(label + "T12:00:00").toLocaleDateString("pt-BR")}
      </p>
      {payload.map((p) => {
        const meta = subjectMap.get(p.dataKey);
        if (!meta || p.value == null) return null;
        return (
          <div key={p.dataKey} className="flex items-center gap-1.5 mb-0.5">
            <div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: p.color }}
            />
            <span className="text-stone-700 dark:text-stone-200">
              {meta.name}:{" "}
              <span className="font-semibold">{p.value.toFixed(1)}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function GradeEvolutionChart({ assessments }: GradeEvolutionChartProps) {
  const subjectMap = new Map<string, SubjectMeta>();
  const pointsBySubject = new Map<string, Map<string, number>>();

  for (const a of assessments) {
    if (a.grade == null || !a.subject) continue;
    if (!subjectMap.has(a.subject_id)) {
      subjectMap.set(a.subject_id, {
        name: a.subject.name,
        color: a.subject.color,
        count: 0,
      });
      pointsBySubject.set(a.subject_id, new Map());
    }
    const meta = subjectMap.get(a.subject_id)!;
    meta.count++;
    pointsBySubject.get(a.subject_id)!.set(a.date, a.grade);
  }

  if (subjectMap.size === 0) {
    return (
      <div
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 flex flex-col items-center justify-center gap-2"
        style={{ height: 280 }}
      >
        <IconChartLine size={28} className="text-stone-300 dark:text-stone-600" />
        <p className="text-sm text-stone-400">
          Registre avaliações com nota para ver a evolução
        </p>
      </div>
    );
  }

  const allDates = Array.from(
    new Set(
      Array.from(pointsBySubject.values()).flatMap((m) => Array.from(m.keys())),
    ),
  ).sort();

  const data = allDates.map((date) => {
    const row: Record<string, number | string | null> = { date };
    for (const [subjectId, points] of pointsBySubject) {
      row[subjectId] = points.get(date) ?? null;
    }
    return row;
  });

  const subjectEntries = Array.from(subjectMap.entries());

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4">
      <h2 className="text-sm font-semibold text-stone-700 dark:text-stone-200 mb-4">
        Evolução por matéria
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-stone-100 dark:text-stone-800" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "currentColor" }}
            className="text-stone-400"
            tickFormatter={(v: string) =>
              new Date(v + "T12:00:00").toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
              })
            }
          />
          <YAxis
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
            tick={{ fontSize: 11, fill: "currentColor" }}
            className="text-stone-400"
          />
          <Tooltip
            content={
              <CustomTooltip subjectMap={subjectMap} />
            }
          />
          <Legend
            formatter={(value: string) => subjectMap.get(value)?.name ?? value}
            wrapperStyle={{ fontSize: 12 }}
          />
          {subjectEntries.map(([subjectId, meta]) => (
            <Line
              key={subjectId}
              type="monotone"
              dataKey={subjectId}
              name={subjectId}
              stroke={meta.color}
              strokeWidth={2}
              dot={{ r: meta.count < 2 ? 6 : 4, fill: meta.color }}
              activeDot={{ r: 6 }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
