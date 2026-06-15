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
import type { CompetitionFormState } from "@/lib/actions/competitions";
import type { Competition } from "@/types";

const initialState: CompetitionFormState = { error: null, success: false };

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

const SUGGESTIONS = [
  "AMC 8",
  "AMC 10",
  "AMC 12",
  "AIME",
  "USACO Bronze",
  "USACO Silver",
  "USACO Gold",
  "USACO Platinum",
  "AP Computer Science A",
  "AP Calculus BC",
  "AP Chemistry",
  "AP English Language",
  "AP Statistics",
  "AP Physics C: Mechanics",
  "AP Physics C: E&M",
  "SAT",
  "Campeonato Estadual de Judô",
  "Campeonato Brasileiro de Judô",
];

interface CompetitionFormProps {
  childId?: string;
  action: (
    state: CompetitionFormState,
    formData: FormData,
  ) => Promise<CompetitionFormState>;
  defaults?: Partial<Competition>;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CompetitionForm({
  childId,
  action,
  defaults,
  onSuccess,
  onCancel,
}: CompetitionFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) onSuccess?.();
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4 mt-2">
      {childId && <input type="hidden" name="child_id" value={childId} />}

      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="comp-name">Nome</Label>
        <input
          id="comp-name"
          name="name"
          list="comp-suggestions"
          required
          autoFocus
          defaultValue={defaults?.name}
          placeholder="Ex: AMC 10, USACO Bronze..."
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
        <datalist id="comp-suggestions">
          {SUGGESTIONS.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="comp-cat">Categoria</Label>
          <select id="comp-cat" name="category" className={selectClass} defaultValue="">
            <option value="">Selecione</option>
            <option value="Matemática">Matemática</option>
            <option value="Programação">Programação</option>
            <option value="Judô">Judô</option>
            <option value="Idiomas">Idiomas</option>
            <option value="Outros">Outros</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="comp-date">Data</Label>
          <Input
            id="comp-date"
            name="date"
            type="date"
            required
            defaultValue={defaults?.date ?? ""}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="comp-result">Resultado</Label>
        <Input
          id="comp-result"
          name="result"
          placeholder="Ex: Bronze, Score 120, Aprovado, 1º lugar..."
          defaultValue={defaults?.result ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="comp-notes">Notas</Label>
        <textarea
          id="comp-notes"
          name="notes"
          rows={3}
          placeholder="Observações opcionais..."
          defaultValue={defaults?.notes ?? ""}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      <div className="flex gap-2 justify-end mt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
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

interface AddCompetitionDialogProps {
  childId: string;
  createCompetition: (
    state: CompetitionFormState,
    formData: FormData,
  ) => Promise<CompetitionFormState>;
}

export function AddCompetitionDialog({
  childId,
  createCompetition,
}: AddCompetitionDialogProps) {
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
          Adicionar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova competição</DialogTitle>
        </DialogHeader>
        <CompetitionForm
          key={formKey}
          childId={childId}
          action={createCompetition}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
