"use client";

import { useActionState, useEffect, useRef, useState } from "react";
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
import type { JournalFormState } from "@/lib/actions/journal";

const initialState: JournalFormState = { error: null, success: false };

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

interface JournalEntryFormProps {
  childId?: string;
  action: (state: JournalFormState, formData: FormData) => Promise<JournalFormState>;
  defaultDate?: string;
  defaultContent?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}

export function JournalEntryForm({
  childId,
  action,
  defaultDate,
  defaultContent = "",
  onSuccess,
  onCancel,
  autoFocus,
}: JournalEntryFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [charCount, setCharCount] = useState(defaultContent.length);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.success && onSuccess) onSuccess();
  }, [state.success, onSuccess]);

  // Auto-resize on mount for pre-filled content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  function handleTextareaChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setCharCount(e.target.value.length);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      const form = e.currentTarget.closest("form");
      if (form) form.requestSubmit();
    }
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {childId && <input type="hidden" name="child_id" value={childId} />}

      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="entry-date">Data</Label>
        <Input
          id="entry-date"
          name="date"
          type="date"
          required
          defaultValue={defaultDate ?? todayStr()}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="entry-content">Entrada</Label>
        <div className="relative">
          <textarea
            ref={textareaRef}
            id="entry-content"
            name="content"
            required
            rows={6}
            autoFocus={autoFocus}
            defaultValue={defaultContent}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="O que aconteceu hoje? Alguma descoberta especial, frase engraçada, avanço no aprendizado..."
            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none leading-relaxed"
            style={{ minHeight: "144px" }}
          />
          <span className="absolute bottom-2 right-3 text-xs text-stone-300 dark:text-stone-600 pointer-events-none select-none">
            {charCount}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-stone-400 hidden sm:block">
          ⌘↩ para salvar
        </span>
        <div className="flex gap-2 ml-auto">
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
            {pending ? "Salvando..." : "Salvar entrada"}
          </Button>
        </div>
      </div>
    </form>
  );
}

interface AddJournalEntryDialogProps {
  childId: string;
  createJournalEntry: (
    state: JournalFormState,
    formData: FormData,
  ) => Promise<JournalFormState>;
}

export function AddJournalEntryDialog({
  childId,
  createJournalEntry,
}: AddJournalEntryDialogProps) {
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
          Nova entrada
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova entrada no diário</DialogTitle>
        </DialogHeader>
        <JournalEntryForm
          key={formKey}
          childId={childId}
          action={createJournalEntry}
          autoFocus
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
