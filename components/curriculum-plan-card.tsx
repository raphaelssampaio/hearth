"use client";

import { useState } from "react";
import { IconChevronDown, IconChevronUp, IconClock } from "@tabler/icons-react";
import { getGradeLabel, getPhaseLabel } from "@/lib/utils";
import type { CurriculumPlanWithSubjects } from "@/types";

interface CurriculumPlanCardProps {
  plan: CurriculumPlanWithSubjects;
}

export function CurriculumPlanCard({ plan }: CurriculumPlanCardProps) {
  const [expanded, setExpanded] = useState(false);

  const totalSessions = plan.subjects.reduce(
    (sum, s) => sum + (s.weekly_sessions?.length ?? 0),
    0,
  );

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                {getGradeLabel(plan.grade, plan.school_year)}
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400">
                {getPhaseLabel(plan.phase)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-400">
              <span>{plan.school_year}</span>
              <span>·</span>
              <span>{plan.subjects.length} disciplinas</span>
              <span>·</span>
              <span>{totalSessions} sessões/semana</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Subject color chips */}
          <div className="hidden sm:flex items-center gap-1.5">
            {plan.subjects.slice(0, 6).map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{ background: s.color + "22", color: s.color }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: s.color }}
                />
                {s.name.split(" ")[0]}
              </span>
            ))}
          </div>
          {expanded ? (
            <IconChevronUp size={16} className="text-stone-400 shrink-0" />
          ) : (
            <IconChevronDown size={16} className="text-stone-400 shrink-0" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-stone-100 dark:border-stone-800 px-5 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plan.subjects.map((subject) => (
              <div
                key={subject.id}
                className="rounded-lg border p-3"
                style={{
                  borderColor: subject.color + "44",
                  background: subject.color + "0D",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: subject.color }}
                  />
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-100">
                    {subject.name}
                  </span>
                </div>
                {subject.materials && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-3 mb-2">
                    {subject.materials}
                  </p>
                )}
                {subject.weekly_sessions && subject.weekly_sessions.length > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-stone-400">
                    <IconClock size={10} />
                    <span>
                      {subject.weekly_sessions.length}×/sem ·{" "}
                      {subject.weekly_sessions[0].duration_min}min
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
