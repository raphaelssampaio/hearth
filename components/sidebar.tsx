"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  IconHome2,
  IconCalendarWeek,
  IconLayoutGrid,
  IconChartBar,
  IconBooks,
  IconTrophy,
  IconNotebook,
  IconPackage,
  IconFileText,
  IconFileImport,
  IconSettings,
  IconLeaf,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconSun,
  IconMoon,
} from "@tabler/icons-react";
import { useTheme } from "next-themes";
import { ChildSwitcherButton } from "@/components/child-switcher-button";
import type { Child } from "@/types";

const navItems = [
  {
    label: "Principal",
    items: [
      { href: "/", icon: IconHome2, label: "Início" },
      { href: "/week", icon: IconCalendarWeek, label: "Semana" },
      { href: "/curriculum", icon: IconLayoutGrid, label: "Currículo" },
      { href: "/grades", icon: IconChartBar, label: "Boletim" },
    ],
  },
  {
    label: "Registro",
    items: [
      { href: "/books", icon: IconBooks, label: "Leituras" },
      { href: "/competitions", icon: IconTrophy, label: "Competições" },
      { href: "/journal", icon: IconNotebook, label: "Diário" },
    ],
  },
  {
    label: "Gestão",
    items: [
      { href: "/materials", icon: IconPackage, label: "Materiais" },
      { href: "/report", icon: IconFileText, label: "Relatório PDF" },
      { href: "/import", icon: IconFileImport, label: "Importar Excel" },
      { href: "/settings", icon: IconSettings, label: "Configurações" },
    ],
  },
];

interface SidebarProps {
  childrenData: Child[];
  activeChild: Child | null;
  children: React.ReactNode;
}

export function Sidebar({ childrenData, activeChild, children }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex h-screen overflow-hidden bg-stone-50 dark:bg-stone-950">
      {/* SIDEBAR */}
      <aside
        className={cn(
          "flex flex-col border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 transition-all duration-200 shrink-0",
          collapsed ? "w-16" : "w-60",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-stone-200 dark:border-stone-800 min-h-16">
          <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center shrink-0">
            <IconLeaf size={16} className="text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="text-sm font-semibold text-stone-800 dark:text-stone-100">
                Hearth
              </div>
              <div className="text-xs text-stone-400">Homeschool</div>
            </div>
          )}
        </div>

        {/* Child switcher */}
        <ChildSwitcherButton
          children={childrenData}
          activeChild={activeChild}
          collapsed={collapsed}
        />

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 mt-1">
          {navItems.map((section) => (
            <div key={section.label} className="mb-1">
              {!collapsed && (
                <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-stone-400">
                  {section.label}
                </div>
              )}
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 mx-2 px-2.5 py-2 rounded-md text-sm transition-colors",
                      isActive
                        ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 font-medium"
                        : "text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200",
                      collapsed && "justify-center",
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={18} className="shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-stone-200 dark:border-stone-800 p-3 flex items-center gap-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-7 h-7 rounded-md border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors shrink-0"
            title={collapsed ? "Expandir" : "Colapsar"}
          >
            {collapsed ? (
              <IconLayoutSidebarLeftExpand size={15} />
            ) : (
              <IconLayoutSidebarLeftCollapse size={15} />
            )}
          </button>
          {!collapsed && (
            <span className="text-xs text-stone-400 truncate">
              Rapha & família
            </span>
          )}
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex items-center justify-between px-6 shrink-0">
          <div>
            <div className="text-sm font-semibold text-stone-800 dark:text-stone-100">
              Bom dia, Rapha 👋
            </div>
            {childrenData.length > 1 && activeChild && (
              <div className="text-xs text-stone-400 mt-0.5">
                Acompanhando: {activeChild.name}
              </div>
            )}
            {childrenData.length <= 1 && (
              <div className="text-xs text-stone-400 mt-0.5">
                {new Date().toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </div>
            )}
          </div>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-8 h-8 rounded-md border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            {theme === "dark" ? <IconSun size={16} /> : <IconMoon size={16} />}
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-stone-50 dark:bg-stone-950">
          {children}
        </main>
      </div>
    </div>
  );
}
