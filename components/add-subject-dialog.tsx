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
import { ColorSwatchPicker, PRESET_COLORS } from "@/components/color-swatch-picker";
import { createSubject } from "@/lib/actions/curriculum";
import type { SubjectFormState } from "@/lib/actions/curriculum";

const initial: SubjectFormState = { error: null, success: false };

interface AddSubjectDialogProps {
  planId: string;
}

export function AddSubjectDialog({ planId }: AddSubjectDialogProps) {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(PRESET_COLORS[2].hex); // default green
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState(createSubject, initial);

  useEffect(() => {
    if (state.success) {
      setOpen(false);
      setColor(PRESET_COLORS[2].hex);
      formRef.current?.reset();
    }
  }, [state.success]);

  function handleOpenChange(v: boolean) {
    setOpen(v);
    if (v) {
      setColor(PRESET_COLORS[2].hex);
      formRef.current?.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 text-xs text-green-700 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 font-medium transition-colors py-1"
        >
          <IconPlus size={14} />
          Adicionar disciplina
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova disciplina</DialogTitle>
        </DialogHeader>
        <form ref={formRef} action={formAction} className="flex flex-col gap-4 mt-2">
          <input type="hidden" name="plan_id" value={planId} />

          {state.error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
              {state.error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sub-name">Nome</Label>
            <Input
              id="add-sub-name"
              name="name"
              placeholder="Ex: Matemática"
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Cor</Label>
            <ColorSwatchPicker value={color} onChange={setColor} name="color" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sub-materials">Materiais</Label>
            <textarea
              id="add-sub-materials"
              name="materials"
              rows={4}
              placeholder="Descreva os materiais curriculares..."
              className="flex min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="add-sub-notes">
              Notas <span className="text-stone-400 font-normal">(opcional)</span>
            </Label>
            <textarea
              id="add-sub-notes"
              name="notes"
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
              {pending ? "Salvando..." : "Adicionar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
