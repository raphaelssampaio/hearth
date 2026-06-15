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
import { ColorSwatchPicker } from "@/components/color-swatch-picker";
import { updateSubject } from "@/lib/actions/curriculum";
import type { SubjectFormState } from "@/lib/actions/curriculum";
import type { SubjectWithSessions } from "@/types";

const initial: SubjectFormState = { error: null, success: false };

interface EditSubjectDialogProps {
  subject: SubjectWithSessions;
}

export function EditSubjectDialog({ subject }: EditSubjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(subject.color);

  const action = updateSubject.bind(null, subject.id);
  const [state, formAction, pending] = useActionState(action, initial);

  // Reset color when dialog re-opens with (possibly updated) subject
  useEffect(() => {
    if (open) setColor(subject.color);
  }, [open, subject.color]);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors"
          aria-label="Editar disciplina"
        >
          <IconPencil size={13} />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar disciplina</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4 mt-2">
          {state.error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-name">Nome</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={subject.name}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Cor</Label>
            <ColorSwatchPicker value={color} onChange={setColor} name="color" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-materials">Materiais</Label>
            <textarea
              id="edit-materials"
              name="materials"
              defaultValue={subject.materials ?? ""}
              rows={4}
              placeholder="Descreva os materiais curriculares..."
              className="flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-notes">
              Notas <span className="text-stone-400 font-normal">(opcional)</span>
            </Label>
            <textarea
              id="edit-notes"
              name="notes"
              defaultValue={(subject as { notes?: string }).notes ?? ""}
              rows={2}
              placeholder="Observações adicionais..."
              className="flex min-h-[56px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end mt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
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
