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
import { StarRating } from "@/components/star-rating";
import type { BookFormState } from "@/lib/actions/books";
import type { BookRead } from "@/types";

const initialState: BookFormState = { error: null, success: false };

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

interface BookFormProps {
  childId?: string;
  action: (state: BookFormState, formData: FormData) => Promise<BookFormState>;
  defaults?: Partial<BookRead>;
  onSuccess: () => void;
  onCancel: () => void;
}

function BookForm({ childId, action, defaults, onSuccess, onCancel }: BookFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [rating, setRating] = useState(defaults?.rating ?? 0);

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4 mt-2">
      {childId && <input type="hidden" name="child_id" value={childId} />}
      <input type="hidden" name="rating" value={rating} />

      {state.error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-title">Título</Label>
        <Input
          id="book-title"
          name="title"
          placeholder="Ex: A Viagem do Peregrino"
          required
          autoFocus
          defaultValue={defaults?.title}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-author">Autor</Label>
        <Input
          id="book-author"
          name="author"
          placeholder="Ex: John Bunyan"
          defaultValue={defaults?.author ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-date">Data de conclusão</Label>
        <Input
          id="book-date"
          name="date_finished"
          type="date"
          defaultValue={defaults?.date_finished ?? todayStr()}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Avaliação</Label>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="book-notes">Notas</Label>
        <textarea
          id="book-notes"
          name="notes"
          rows={3}
          placeholder="O que achou do livro?"
          defaultValue={defaults?.notes ?? ""}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm resize-none placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      <div className="flex gap-2 justify-end mt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="bg-green-700 hover:bg-green-800">
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

interface AddBookDialogProps {
  childId: string;
  createBook: (state: BookFormState, formData: FormData) => Promise<BookFormState>;
}

export function AddBookDialog({ childId, createBook }: AddBookDialogProps) {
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
          Adicionar livro
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar livro</DialogTitle>
        </DialogHeader>
        <BookForm
          key={formKey}
          childId={childId}
          action={createBook}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

interface EditBookDialogProps {
  book: BookRead;
  updateBook: (
    id: string,
    state: BookFormState,
    formData: FormData,
  ) => Promise<BookFormState>;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function EditBookDialog({
  book,
  updateBook,
  open,
  onOpenChange,
}: EditBookDialogProps) {
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(v: boolean) {
    onOpenChange(v);
    if (v) setFormKey((k) => k + 1);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar livro</DialogTitle>
        </DialogHeader>
        <BookForm
          key={formKey}
          action={updateBook.bind(null, book.id)}
          defaults={book}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
