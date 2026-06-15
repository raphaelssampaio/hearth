"use client";

import { useActionState, useEffect, useState } from "react";
import { IconPencil, IconLoader2 } from "@tabler/icons-react";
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
import { updateWeeklySession } from "@/lib/actions/week";
import type { SessionFormState } from "@/lib/actions/week";
import type { WeeklySessionWithSubject } from "@/types";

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

interface EditSessionDialogProps {
  session: WeeklySessionWithSubject;
}

export function EditSessionDialog({ session }: EditSessionDialogProps) {
  const [open, setOpen] = useState(false);

  const action = updateWeeklySession.bind(null, session.id);
  const [state, formAction, pending] = useActionState(action, initial);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="w-5 h-5 flex items-center justify-center rounded bg-white/90 dark:bg-stone-800/90 shadow-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 transition-colors"
          aria-label="Editar sessão"
          onClick={(e) => e.stopPropagation()}
        >
          <IconPencil size={10} />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Editar sessão</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="flex flex-col gap-4 mt-2">
          {state.error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          {/* Subject (readonly) */}
          <div className="flex flex-col gap-1.5">
            <Label>Disciplina</Label>
            <div className="flex items-center gap-2 h-10 rounded-md border border-input bg-muted px-3">
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: session.subject.color }}
              />
              <span className="text-sm text-muted-foreground">
                {session.subject.name}
              </span>
            </div>
            <p className="text-[11px] text-stone-400">
              Para mudar a disciplina, exclua esta sessão e adicione uma nova.
            </p>
          </div>

          {/* Day */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-sess-day">Dia da semana</Label>
            <select
              id="edit-sess-day"
              name="day_of_week"
              defaultValue={String(session.day_of_week)}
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
            <Label htmlFor="edit-sess-time">Horário</Label>
            <Input
              id="edit-sess-time"
              name="time_slot"
              list="edit-time-slot-list"
              defaultValue={session.time_slot}
              placeholder="Ex: 8h, 9h30"
              required
            />
            <datalist id="edit-time-slot-list">
              {TIME_SUGGESTIONS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-sess-dur">Duração</Label>
            <select
              id="edit-sess-dur"
              name="duration_min"
              defaultValue={String(session.duration_min)}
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
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
