"use client";

import { useOptimistic, useTransition, startTransition } from "react";
import { useRouter } from "next/navigation";
import { IconPlus } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { toggleSessionLog, deleteWeeklySession } from "@/lib/actions/week";
import { WeekCell } from "@/components/week-cell";
import { AddSessionDialog } from "@/components/add-session-dialog";
import type {
  CurriculumPlanWithSubjects,
  DailyLog,
  Subject,
  SubjectWithSessions,
  WeeklySession,
  WeeklySessionWithSubject,
} from "@/types";

const DAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex"];

function parseTimeSlot(slot: string): number {
  const m = slot.match(/^(\d+)h(\d+)?$/);
  if (!m) return 0;
  return parseInt(m[1]) + (m[2] ? parseInt(m[2]) / 60 : 0);
}

type LogAction = {
  sessionId: string;
  date: string;
  newStatus: "done" | "skipped" | null;
};

interface WeekGridProps {
  plan: CurriculumPlanWithSubjects;
  logs: DailyLog[];
  childId: string;
  weekStart: string;
  isEditing?: boolean;
}

export function WeekGrid({
  plan,
  logs,
  childId,
  weekStart,
  isEditing = false,
}: WeekGridProps) {
  const router = useRouter();
  const [isPending, startLogTransition] = useTransition();

  // ─── Optimistic logs ───────────────────────────────────────────────────────
  const [optimisticLogs, updateOptimisticLog] = useOptimistic(
    logs,
    (state: DailyLog[], action: LogAction) => {
      if (action.newStatus === null) {
        return state.filter(
          (l) => !(l.session_id === action.sessionId && l.date === action.date),
        );
      }
      const exists = state.some(
        (l) => l.session_id === action.sessionId && l.date === action.date,
      );
      if (exists) {
        return state.map((l) =>
          l.session_id === action.sessionId && l.date === action.date
            ? { ...l, status: action.newStatus! }
            : l,
        );
      }
      return [
        ...state,
        {
          id: `opt-${action.sessionId}-${action.date}`,
          child_id: childId,
          session_id: action.sessionId,
          date: action.date,
          status: action.newStatus,
          notes: undefined,
        },
      ];
    },
  );

  // ─── Optimistic sessions ───────────────────────────────────────────────────
  const initialSessions: WeeklySessionWithSubject[] = plan.subjects.flatMap(
    (subject) =>
      (subject.weekly_sessions ?? []).map(
        (session): WeeklySessionWithSubject => ({
          ...(session as WeeklySession),
          subject: subject as Subject,
        }),
      ),
  );

  const [optimisticSessions, removeSession] = useOptimistic(
    initialSessions,
    (state, id: string) => state.filter((s) => s.id !== id),
  );

  function handleDeleteSession(id: string) {
    startTransition(async () => {
      removeSession(id);
      await deleteWeeklySession(id);
    });
  }

  // ─── Time slots from optimistic sessions ──────────────────────────────────
  const timeSlots = [
    ...new Set(optimisticSessions.map((s) => s.time_slot)),
  ].sort((a, b) => parseTimeSlot(a) - parseTimeSlot(b));

  // Grid: time_slot → day_of_week → sessions[]
  const grid = new Map<string, Map<number, WeeklySessionWithSubject[]>>();
  for (const slot of timeSlots) {
    const dayMap = new Map<number, WeeklySessionWithSubject[]>();
    for (let d = 0; d < 5; d++) dayMap.set(d, []);
    grid.set(slot, dayMap);
  }
  for (const session of optimisticSessions) {
    grid.get(session.time_slot)?.get(session.day_of_week)?.push(session);
  }

  // ─── Week dates ────────────────────────────────────────────────────────────
  const weekDates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(weekStart + "T12:00:00");
    d.setDate(d.getDate() + i);
    return d;
  });

  // ─── Progress ──────────────────────────────────────────────────────────────
  const totalScheduled = optimisticSessions.length;
  const doneCount = optimisticLogs.filter((l) => l.status === "done").length;
  const progressPct =
    totalScheduled > 0 ? Math.round((doneCount / totalScheduled) * 100) : 0;

  // ─── Week label ────────────────────────────────────────────────────────────
  const s = weekDates[0];
  const e = weekDates[4];
  const mon = e
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
  const weekLabel = `Semana de ${s.getDate()} a ${e.getDate()} de ${mon}`;

  function navigate(offset: number) {
    const d = new Date(weekStart + "T12:00:00");
    d.setDate(d.getDate() + offset * 7);
    router.push(`/week?week=${d.toISOString().split("T")[0]}`);
  }

  function handleToggle(session: WeeklySessionWithSubject, date: string) {
    const existing = optimisticLogs.find(
      (l) => l.session_id === session.id && l.date === date,
    );
    const currentStatus = existing?.status ?? null;
    const nextStatus: "done" | "skipped" | null =
      currentStatus === null ? "done" : currentStatus === "done" ? "skipped" : null;

    startLogTransition(async () => {
      updateOptimisticLog({ sessionId: session.id, date, newStatus: nextStatus });
      await toggleSessionLog(childId, session.id, date, currentStatus);
    });
  }

  const subjects = plan.subjects as SubjectWithSessions[];

  return (
    <div className="flex flex-col gap-4">
      {/* Week navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="text-xs text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
        >
          ← Semana anterior
        </button>
        <span className="text-sm font-medium text-stone-700 dark:text-stone-300">
          {weekLabel}
        </span>
        <button
          onClick={() => navigate(1)}
          className="text-xs text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
        >
          Próxima semana →
        </button>
      </div>

      {/* Progress bar */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-stone-500 dark:text-stone-400">
            {doneCount} de {totalScheduled} sessões concluídas esta semana
          </span>
          <span className="text-xs font-semibold text-green-700 dark:text-green-400">
            {progressPct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-green-600 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Grid */}
      <div
        className={cn(
          "overflow-x-auto rounded-xl transition-all",
          isEditing && "outline outline-2 outline-dashed outline-green-300 dark:outline-green-700 outline-offset-2",
        )}
      >
        <div className="min-w-[640px]">
          {/* Header row */}
          <div className="grid grid-cols-[72px_repeat(5,1fr)] gap-1.5 mb-2">
            <div />
            {weekDates.map((date, i) => (
              <div
                key={i}
                className="text-center text-xs font-semibold text-stone-500 dark:text-stone-400 py-1.5"
              >
                {DAY_LABELS[i]} {date.getDate()}/{date.getMonth() + 1}
              </div>
            ))}
          </div>

          {/* Time-slot rows */}
          {timeSlots.map((slot) => {
            const dayMap = grid.get(slot)!;
            return (
              <div
                key={slot}
                className="grid grid-cols-[72px_repeat(5,1fr)] gap-1.5 mb-1.5"
              >
                <div className="flex items-start justify-end pt-2.5 pr-3 text-[11px] font-mono text-stone-400 dark:text-stone-500">
                  {slot}
                </div>

                {Array.from({ length: 5 }, (_, day) => {
                  const sessions = dayMap.get(day) ?? [];
                  const date = weekDates[day].toISOString().split("T")[0];

                  if (sessions.length === 0) {
                    if (isEditing) {
                      return (
                        <AddSessionDialog
                          key={day}
                          planId={plan.id}
                          subjects={subjects}
                          defaultDay={day}
                          defaultTimeSlot={slot}
                          trigger={
                            <button
                              type="button"
                              className="min-h-[52px] rounded-lg border border-dashed border-stone-200 dark:border-stone-700 flex items-center justify-center transition-colors hover:border-green-300 hover:bg-green-50/30 dark:hover:bg-green-950/20 group/empty"
                            >
                              <IconPlus
                                size={14}
                                className="text-stone-300 group-hover/empty:text-green-500 transition-colors"
                              />
                            </button>
                          }
                        />
                      );
                    }
                    return (
                      <div
                        key={day}
                        className="min-h-[52px] rounded-lg bg-stone-50 dark:bg-stone-900/30 border border-stone-100 dark:border-stone-800/40"
                      />
                    );
                  }

                  return (
                    <div key={day} className="flex flex-col gap-1">
                      {sessions.map((session) => {
                        const log =
                          optimisticLogs.find(
                            (l) => l.session_id === session.id && l.date === date,
                          ) ?? null;
                        return (
                          <WeekCell
                            key={session.id}
                            session={session}
                            date={date}
                            log={log}
                            onToggle={() => handleToggle(session, date)}
                            optimisticStatus={log?.status ?? null}
                            isPending={isPending}
                            isEditing={isEditing}
                            onDelete={handleDeleteSession}
                          />
                        );
                      })}

                      {/* Add to existing slot in edit mode */}
                      {isEditing && (
                        <AddSessionDialog
                          planId={plan.id}
                          subjects={subjects}
                          defaultDay={day}
                          defaultTimeSlot={slot}
                          trigger={
                            <button
                              type="button"
                              className="min-h-[24px] rounded border border-dashed border-stone-200 dark:border-stone-700 flex items-center justify-center transition-colors hover:border-green-300 hover:bg-green-50/30 dark:hover:bg-green-950/20 group/addmore"
                            >
                              <IconPlus
                                size={10}
                                className="text-stone-300 group-hover/addmore:text-green-500 transition-colors"
                              />
                            </button>
                          }
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add new time slot row when editing */}
      {isEditing && (
        <div className="flex items-center justify-center pt-1">
          <AddSessionDialog
            planId={plan.id}
            subjects={subjects}
          />
        </div>
      )}
    </div>
  );
}
