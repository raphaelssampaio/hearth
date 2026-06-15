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
import type { ChildFormState } from "@/lib/actions/children";

const initialState: ChildFormState = { error: null, success: false };

interface ChildFormProps {
  createChild: (state: ChildFormState, formData: FormData) => Promise<ChildFormState>;
  onSuccess: () => void;
  onCancel: () => void;
}

function ChildForm({ createChild, onSuccess, onCancel }: ChildFormProps) {
  const [state, action, pending] = useActionState(createChild, initialState);

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={action} className="flex flex-col gap-4 mt-2">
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
          placeholder="Ex: Asaph"
          required
          autoFocus
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="birth_date">Data de nascimento</Label>
        <Input id="birth_date" name="birth_date" type="date" required />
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

interface AddChildDialogProps {
  createChild: (state: ChildFormState, formData: FormData) => Promise<ChildFormState>;
}

export function AddChildDialog({ createChild }: AddChildDialogProps) {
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
          Adicionar filho
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Novo filho</DialogTitle>
        </DialogHeader>
        <ChildForm
          key={formKey}
          createChild={createChild}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
