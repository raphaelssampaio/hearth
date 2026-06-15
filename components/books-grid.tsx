"use client";

import { useOptimistic, useState, startTransition } from "react";
import { BookCard } from "@/components/book-card";
import { BooksFilters } from "@/components/books-filters";
import type { BookRead } from "@/types";
import type { BookFormState } from "@/lib/actions/books";

interface BooksGridProps {
  books: BookRead[];
  searchQuery: string;
  yearFilter: string;
  deleteBook: (id: string) => Promise<void>;
  updateBook: (
    id: string,
    state: BookFormState,
    formData: FormData,
  ) => Promise<BookFormState>;
}

function BooksGrid({
  books,
  searchQuery,
  yearFilter,
  deleteBook,
  updateBook,
}: BooksGridProps) {
  const [optimistic, removeOptimistic] = useOptimistic(
    books,
    (state, id: string) => state.filter((b) => b.id !== id),
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteBook(id);
    });
  }

  const filtered = optimistic.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      (b.author ?? "").toLowerCase().includes(q);
    const matchesYear =
      !yearFilter || b.date_finished?.startsWith(yearFilter);
    return matchesSearch && matchesYear;
  });

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-sm text-stone-400">
          {searchQuery || yearFilter
            ? "Nenhum livro encontrado para essa busca"
            : "Nenhum livro ainda"}
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-stone-400 mb-3">
        Exibindo {filtered.length} de {optimistic.length}{" "}
        {optimistic.length === 1 ? "livro" : "livros"}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            onDelete={handleDelete}
            updateBook={updateBook}
          />
        ))}
      </div>
    </div>
  );
}

interface BooksContainerProps {
  books: BookRead[];
  deleteBook: (id: string) => Promise<void>;
  updateBook: (
    id: string,
    state: BookFormState,
    formData: FormData,
  ) => Promise<BookFormState>;
}

export function BooksContainer({
  books,
  deleteBook,
  updateBook,
}: BooksContainerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");

  const years = Array.from(
    new Set(
      books
        .filter((b) => b.date_finished)
        .map((b) => b.date_finished!.slice(0, 4)),
    ),
  ).sort((a, b) => b.localeCompare(a));

  return (
    <div className="flex flex-col gap-4">
      <BooksFilters
        years={years}
        onSearch={setSearchQuery}
        onYearChange={setYearFilter}
      />
      <BooksGrid
        books={books}
        searchQuery={searchQuery}
        yearFilter={yearFilter}
        deleteBook={deleteBook}
        updateBook={updateBook}
      />
    </div>
  );
}
