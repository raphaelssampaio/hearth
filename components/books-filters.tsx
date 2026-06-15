"use client";

import { useRef, useState } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";

const selectClass =
  "h-9 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 text-sm text-stone-700 dark:text-stone-200 focus:outline-none focus:ring-1 focus:ring-stone-300 dark:focus:ring-stone-600 w-36 shrink-0 transition-colors";

interface BooksFiltersProps {
  years: string[];
  onSearch: (q: string) => void;
  onYearChange: (year: string) => void;
}

export function BooksFilters({ years, onSearch, onYearChange }: BooksFiltersProps) {
  const [value, setValue] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setValue(v);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch(v), 300);
  }

  function handleClear() {
    setValue("");
    if (timerRef.current) clearTimeout(timerRef.current);
    onSearch("");
  }

  return (
    <div className="flex gap-2 items-center">
      <div className="relative flex-1">
        <IconSearch
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
        />
        <input
          type="text"
          value={value}
          onChange={handleSearchChange}
          placeholder="Buscar por título ou autor..."
          className="w-full h-9 pl-9 pr-8 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm text-stone-700 dark:text-stone-200 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-300 dark:focus:ring-stone-600 transition-colors"
        />
        {value && (
          <button
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
            aria-label="Limpar busca"
          >
            <IconX size={13} />
          </button>
        )}
      </div>
      <select
        className={selectClass}
        onChange={(e) => onYearChange(e.target.value)}
        defaultValue=""
      >
        <option value="">Todos os anos</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}
