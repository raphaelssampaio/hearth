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
import type { MaterialFormState } from "@/lib/actions/materials";

const initialState: MaterialFormState = { error: null, success: false };

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

interface MaterialFormProps {
  childId: string;
  createMaterial: (
    state: MaterialFormState,
    formData: FormData,
  ) => Promise<MaterialFormState>;
  onSuccess: () => void;
  onCancel: () => void;
}

function MaterialForm({
  childId,
  createMaterial,
  onSuccess,
  onCancel,
}: MaterialFormProps) {
  const [state, action, pending] = useActionState(createMaterial, initialState);
  const [type, setType] = useState<string>("");

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  const showCost = type === "subscription" || type === "book";
  const showRenewal = type === "subscription";

  return (
    <form action={action} className="flex flex-col gap-4 mt-2">
      <input type="hidden" name="child_id" value={childId} />

      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Nome</Label>
        <Input
          id="name"
          name="name"
          placeholder="Ex: Beast Academy, BJU Press"
          required
          autoFocus
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="provider">Fornecedor</Label>
        <Input
          id="provider"
          name="provider"
          placeholder="Ex: Art of Problem Solving, AmblesideOnline"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="type">Tipo</Label>
          <select
            id="type"
            name="type"
            className={selectClass}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Selecione</option>
            <option value="subscription">Assinatura</option>
            <option value="book">Livro</option>
            <option value="free">Gratuito</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status</Label>
          <select id="status" name="status" className={selectClass} defaultValue="planned">
            <option value="planned">Planejado</option>
            <option value="active">Ativo</option>
            <option value="completed">Concluído</option>
          </select>
        </div>
      </div>

      {showCost && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cost_usd">
            Custo (USD){type === "subscription" ? "/mês" : " — único"}
          </Label>
          <Input
            id="cost_usd"
            name="cost_usd"
            type="number"
            min="0"
            step="0.01"
            placeholder="Ex: 14.99"
          />
        </div>
      )}

      {showRenewal && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="renewal_date">Data de renovação</Label>
          <Input id="renewal_date" name="renewal_date" type="date" />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="url">URL</Label>
        <Input
          id="url"
          name="url"
          type="url"
          placeholder="https://..."
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Notas</Label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          placeholder="Observações opcionais..."
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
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

interface AddMaterialDialogProps {
  childId: string;
  createMaterial: (
    state: MaterialFormState,
    formData: FormData,
  ) => Promise<MaterialFormState>;
}

export function AddMaterialDialog({ childId, createMaterial }: AddMaterialDialogProps) {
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
          Adicionar material
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo material</DialogTitle>
        </DialogHeader>
        <MaterialForm
          key={formKey}
          childId={childId}
          createMaterial={createMaterial}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
