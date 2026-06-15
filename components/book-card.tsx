"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { StarRating } from "@/components/star-rating";
import { EditBookDialog } from "@/components/add-book-dialog";
import type { BookRead } from "@/types";
import type { BookFormState } from "@/lib/actions/books";

const AVATAR_COLORS = [
  "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
];

function hashTitle(title: string): number {
  let h = 0;
  for (let i = 0; i < title.length; i++) {
    h = ((h * 31) + title.charCodeAt(i)) >>> 0;
  }
  return h % 8;
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr + "T12:00:00"), "d MMM yyyy", { locale: ptBR });
}

interface BookCardProps {
  book: BookRead;
  onDelete: (id: string) => void;
  updateBook: (
    id: string,
    state: BookFormState,
    formData: FormData,
  ) => Promise<BookFormState>;
}

export function BookCard({ book, onDelete, updateBook }: BookCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const colorClass = AVATAR_COLORS[hashTitle(book.title)];
  const initial = book.title.charAt(0).toUpperCase();

  return (
    <>
      <div className="group relative bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
        {/* Action buttons — reveal on hover */}
        <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => { setEditOpen(true); setConfirming(false); }}
            className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Editar livro"
          >
            <IconPencil size={14} />
          </button>
          {confirming ? (
            <div className="flex items-center gap-1 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-md px-1.5 py-0.5">
              <button
                onClick={() => onDelete(book.id)}
                className="text-xs text-red-600 hover:text-red-700 font-medium"
              >
                Excluir
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="text-xs text-stone-400 hover:text-stone-600"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              className="w-7 h-7 flex items-center justify-center rounded-md text-stone-400 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
              aria-label="Excluir livro"
            >
              <IconTrash size={14} />
            </button>
          )}
        </div>

        {/* Avatar + title row */}
        <div className="flex items-start gap-3 pr-14">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold shrink-0 ${colorClass}`}
          >
            {initial}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-stone-800 dark:text-stone-100 line-clamp-2 leading-snug">
              {book.title}
            </span>
            {book.author && (
              <span className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                {book.author}
              </span>
            )}
          </div>
        </div>

        {/* Rating */}
        {book.rating != null && book.rating > 0 ? (
          <StarRating value={book.rating} readonly />
        ) : (
          <span className="text-xs text-stone-300 dark:text-stone-600">Sem avaliação</span>
        )}

        {/* Date + notes */}
        <div className="flex flex-col gap-1 mt-auto">
          {book.date_finished && (
            <span className="text-xs text-stone-400">
              {formatDate(book.date_finished)}
            </span>
          )}
          {book.notes && (
            <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
              {book.notes}
            </p>
          )}
        </div>
      </div>

      <EditBookDialog
        book={book}
        updateBook={updateBook}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
}
