"use client";

import { useState } from "react";
import Link from "next/link";
import { IconTrash, IconCalendar } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getInitials, getAgeFromBirthDate } from "@/lib/utils";
import type { Child } from "@/types";

interface ChildCardProps {
  child: Child;
  onDelete: (id: string) => Promise<void>;
}

export function ChildCard({ child, onDelete }: ChildCardProps) {
  const [confirming, setConfirming] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirming) {
      setConfirming(true);
      return;
    }
    await onDelete(child.id);
  }

  const birthFormatted = new Date(child.birth_date + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <Link href={`/children/${child.id}`} className="block">
      <div className="relative group bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className={[
                  "absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity",
                  confirming
                    ? "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                    : "text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950",
                ].join(" ")}
                onClick={handleDelete}
                onBlur={() => setConfirming(false)}
              >
                <IconTrash size={14} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {confirming ? "Clique para confirmar" : "Excluir"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-green-700 flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-semibold">
              {getInitials(child.name)}
            </span>
          </div>
          <div>
            <div className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              {child.name}
            </div>
            <div className="text-xs text-stone-400">
              {getAgeFromBirthDate(child.birth_date)} anos
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-500">
          <IconCalendar size={13} />
          <span>{birthFormatted}</span>
        </div>
      </div>
    </Link>
  );
}
