"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconPlus } from "@tabler/icons-react";
import type { Subject } from "@/types";
import type { AssessmentFormState } from "@/lib/actions/assessments";

const initialState: AssessmentFormState = { error: null, success: false };

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-transparent";

interface AssessmentFormProps {
  childId: string;
  subjects: Subject[];
  createAssessment: (
    state: AssessmentFormState,
    formData: FormData,
  ) => Promise<AssessmentFormState>;
  onSuccess: () => void;
  onCancel: () => void;
}

function AssessmentForm({
  childId,
  subjects,
  createAssessment,
  onSuccess,
  onCancel,
}: AssessmentFormProps) {
  const [state, action, pending] = useActionState(createAssessment, initialState);

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={action} className="flex flex-col gap-4 mt-2">
      <input type="hidden" name="child_id" value={childId} />

      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="subject_id">Matéria</Label>
        <select id="subject_id" name="subject_id" required className={selectClass}>
          <option value="">Selecione uma matéria</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="type">Tipo</Label>
        <select id="type" name="type" required className={selectClass}>
          <option value="">Selecione o tipo</option>
          <option value="annual">Avaliação Anual</option>
          <option value="quarterly">Avaliação Trimestral</option>
          <option value="informal">Avaliação Informal</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="date">Data</Label>
        <Input id="date" name="date" type="date" required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="grade">Nota (0–10)</Label>
        <Input
          id="grade"
          name="grade"
          type="number"
          min="0"
          max="10"
          step="0.1"
          placeholder="Ex: 8.5"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Observações</Label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="Observações opcionais..."
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="flex gap-2 justify-end mt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={pending}
          className="bg-green-700 hover:bg-green-800"
        >
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

interface AddAssessmentDialogProps {
  childId: string;
  subjects: Subject[];
  createAssessment: (
    state: AssessmentFormState,
    formData: FormData,
  ) => Promise<AssessmentFormState>;
}

export function AddAssessmentDialog({
  childId,
  subjects,
  createAssessment,
}: AddAssessmentDialogProps) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(v: boolean) {
    setOpen(v);
    if (v) setFormKey((k) => k + 1);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-green-700 hover:bg-green-800 gap-1.5">
          <IconPlus size={16} />
          Nova avaliação
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova avaliação</DialogTitle>
        </DialogHeader>
        <AssessmentForm
          key={formKey}
          childId={childId}
          subjects={subjects}
          createAssessment={createAssessment}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
