import { Suspense } from "react";
import { IconBooks } from "@tabler/icons-react";
import { requireActiveChild } from "@/lib/get-active-child";
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
} from "@/lib/actions/books";
import { AddBookDialog } from "@/components/add-book-dialog";
import { BooksContainer } from "@/components/books-grid";
import { StarRating } from "@/components/star-rating";
import type { BookRead } from "@/types";

function calcStats(books: BookRead[]) {
  const thisYear = new Date().getFullYear().toString();
  const booksThisYear = books.filter((b) =>
    b.date_finished?.startsWith(thisYear),
  ).length;
  const rated = books.filter((b) => b.rating != null && b.rating > 0);
  const avgRating =
    rated.length > 0
      ? rated.reduce((sum, b) => sum + (b.rating ?? 0), 0) / rated.length
      : null;
  return { total: books.length, booksThisYear, avgRating };
}

async function BooksContent({ childId }: { childId: string }) {
  const books = await getBooks(childId);
  const { total, booksThisYear, avgRating } = calcStats(books);

  const statCards = [
    { label: "Total lidos", value: String(total) },
    { label: `Lidos em ${new Date().getFullYear()}`, value: String(booksThisYear) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-800 dark:text-stone-100">
            Leituras
          </h1>
          <p className="text-sm text-stone-400 mt-0.5">
            Livros lidos e avaliados
          </p>
        </div>
        <AddBookDialog childId={childId} createBook={createBook} />
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center mb-4">
            <IconBooks size={28} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-sm font-medium text-stone-600 dark:text-stone-300 mb-1">
            Nenhum livro registrado ainda
          </h2>
          <p className="text-xs text-stone-400 mb-6">
            Adicione o primeiro livro lido
          </p>
          <AddBookDialog childId={childId} createBook={createBook} />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm"
              >
                <p className="text-xs text-stone-400 mb-1">{card.label}</p>
                <p className="text-2xl font-semibold text-stone-800 dark:text-stone-100">
                  {card.value}
                </p>
              </div>
            ))}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm">
              <p className="text-xs text-stone-400 mb-2">Avaliação média</p>
              {avgRating != null ? (
                <div className="flex items-center gap-2">
                  <StarRating value={Math.round(avgRating)} readonly />
                  <span className="text-sm text-stone-500 dark:text-stone-400">
                    {avgRating.toFixed(1)}
                  </span>
                </div>
              ) : (
                <p className="text-2xl font-semibold text-stone-300 dark:text-stone-600">
                  —
                </p>
              )}
            </div>
          </div>

          {/* Filters + grid */}
          <BooksContainer
            books={books}
            deleteBook={deleteBook}
            updateBook={updateBook}
          />
        </div>
      )}
    </div>
  );
}

function BooksSkeleton() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="h-7 w-24 rounded-lg bg-stone-200 dark:bg-stone-800 animate-pulse" />
          <div className="h-4 w-40 rounded bg-stone-100 dark:bg-stone-800 animate-pulse" />
        </div>
        <div className="h-9 w-36 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-20 animate-pulse"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 h-40 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default async function BooksPage() {
  const child = await requireActiveChild();

  return (
    <Suspense fallback={<BooksSkeleton />}>
      <BooksContent childId={child.id} />
    </Suspense>
  );
}
