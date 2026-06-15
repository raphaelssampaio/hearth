"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { IconCheck, IconChevronDown, IconPlus } from "@tabler/icons-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { setActiveChildId } from "@/lib/actions/children-context";
import { getInitials } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Child } from "@/types";

const AVATAR_COLORS = [
  "bg-green-700",
  "bg-blue-700",
  "bg-purple-700",
  "bg-orange-700",
  "bg-teal-700",
];

function avatarColor(index: number): string {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

interface ChildSwitcherButtonProps {
  children: Child[];
  activeChild: Child | null;
  collapsed?: boolean;
}

export function ChildSwitcherButton({
  children,
  activeChild,
  collapsed = false,
}: ChildSwitcherButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const activeIndex = activeChild
    ? children.findIndex((c) => c.id === activeChild.id)
    : 0;

  async function handleSelect(childId: string) {
    startTransition(async () => {
      await setActiveChildId(childId);
      router.refresh();
    });
  }

  if (!activeChild) {
    return (
      <div
        className={cn(
          "mx-3 mt-3 flex items-center gap-2.5 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-800 px-3 py-2",
          collapsed && "justify-center px-0",
        )}
      >
        {collapsed ? (
          <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <IconPlus size={14} className="text-stone-400" />
          </div>
        ) : (
          <p className="text-xs text-stone-400">Nenhum filho</p>
        )}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "mx-3 mt-3 flex items-center gap-2.5 rounded-lg bg-green-50 dark:bg-green-950 border border-green-100 dark:border-green-900 px-3 py-2 cursor-pointer hover:border-green-300 dark:hover:border-green-700 transition-colors w-[calc(100%-24px)] text-left",
            collapsed && "justify-center px-0 w-12",
            isPending && "opacity-70",
          )}
        >
          <div
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center shrink-0",
              avatarColor(activeIndex),
            )}
          >
            <span className="text-white text-xs font-semibold">
              {getInitials(activeChild.name)}
            </span>
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-medium text-stone-800 dark:text-stone-100 truncate">
                  {activeChild.name}
                </div>
                <div className="text-[10px] text-stone-400">
                  {children.length > 1
                    ? `${children.length} filhos`
                    : "Filho único"}
                </div>
              </div>
              <IconChevronDown size={14} className="text-stone-400 shrink-0" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        className="w-[220px]"
        sideOffset={6}
      >
        {children.map((child, i) => {
          const isActive = child.id === activeChild.id;
          return (
            <DropdownMenuItem
              key={child.id}
              onClick={() => !isActive && handleSelect(child.id)}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                  avatarColor(i),
                )}
              >
                <span className="text-white text-[10px] font-semibold">
                  {getInitials(child.name)}
                </span>
              </div>
              <span className="flex-1 text-sm truncate">{child.name}</span>
              {isActive && (
                <IconCheck size={14} className="text-green-600 shrink-0" />
              )}
            </DropdownMenuItem>
          );
        })}

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href="/settings/children"
            className="flex items-center gap-2.5 text-stone-400 cursor-pointer"
          >
            <IconPlus size={14} />
            <span className="text-sm">Adicionar filho</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
