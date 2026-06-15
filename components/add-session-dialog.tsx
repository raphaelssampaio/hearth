"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { IconPlus, IconLoader2 } from "@tabler/icons-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createWeeklySession } from "@/lib/actions/week";
import type { SessionFormState } from "@/lib/actions/week";
import type { SubjectWithSessions } from "@/types";

const initial: SessionFormState = { error: null, success: false };

const DAY_OPTIONS = [
  { value: "0", label: "Segunda-feira" },
  { value: "1", label: "Terça-feira" },
  { value: "2", label: "Quarta-feira" },
  { value: "3", label: "Quinta-feira" },
  { value: "4", label: "Sexta-feira" },
];

const DURATION_OPTIONS = [
  { value: "15", label: "15 min" },
  { value: "20", label: "20 min" },
  { value: "25", label: "25 min" },
  { value: "30", label: "30 min" },
  { value: "45", label: "45 min" },
  { value: "60", label: "60 min" },
  { value: "90", label: "90 min" },
];

const TIME_SUGGESTIONS = [
  "7h", "7h30", "8h", "8h30", "9h", "9h30", "10h", "10h30",
  "11h", "11h30", "12h", "13h", "14h", "14h30", "15h", "15h30",
];

interface AddSessionDialogProps {
  planId: string;
  subjects: SubjectWithSessions[];
  defaultDay?: number;
  defaultTimeSlot?: string;
  trigger?: React.ReactNode;
}

export function AddSessionDialog({
  planId,
  subjects,
  defaultDay,
  defaultTimeSlot,
  trigger,
}: AddSessionDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id ?? "");
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState(createWeeklySession, initial);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0];

  useEffect(() => {
    if (state.success) {
      setOpen(false);
      formRef.current?.reset();
      setSelectedSubjectId(subjects[0]?.id ?? "");
    }
  }, [state.success, subjects]);

  function handleOpenChange(v: boolean) {
    setOpen(v);
    if (v) {
      setSelectedSubjectId(subjects[0]?.id ?? "");
      formRef.current?.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs text-green-700 dark:text-green-400 hover:text-green-800 font-medium transition-colors"
          >
            <IconPlus size={14} />
            Adicionar horário
          </button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Nova sessão</DialogTitle>
        </DialogHeader>

        <form ref={formRef} action={formAction} className="flex flex-col gap-4 mt-2">
          <input type="hidden" name="plan_id" value={planId} />

          {state.error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sess-subject">Disciplina</Label>
            <div className="flex items-center gap-2">
              {selectedSubject && (
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: selectedSubject.color }}
                />
              )}
              <select
                id="add-sess-subject"
                name="subject_id"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                required
                className="flex-1 h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Day */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sess-day">Dia da semana</Label>
            <select
              id="add-sess-day"
              name="day_of_week"
              defaultValue={defaultDay !== undefined ? String(defaultDay) : "0"}
              required
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {DAY_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Time slot */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sess-time">Horário</Label>
            <Input
              id="add-sess-time"
              name="time_slot"
              list="time-slot-list"
              defaultValue={defaultTimeSlot ?? ""}
              placeholder="Ex: 8h, 9h30"
              required
            />
            <datalist id="time-slot-list">
              {TIME_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sess-dur">Duração</Label>
            <select
              id="add-sess-dur"
              name="duration_min"
              defaultValue="30"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 justify-end mt-1">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-green-700 hover:bg-green-800 gap-1.5"
            >
              {pending && <IconLoader2 size={14} className="animate-spin" />}
              {pending ? "Salvando..." : "Adicionar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
