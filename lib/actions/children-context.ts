"use server";

import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import type { Child } from "@/types";

const COOKIE_NAME = "hearth_active_child";
const MAX_AGE = 60 * 60 * 24 * 30;

export async function getActiveChildId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

export async function setActiveChildId(childId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, childId, {
    httpOnly: false,
    maxAge: MAX_AGE,
    path: "/",
    sameSite: "lax",
  });
}

export async function getChildrenWithActive(): Promise<{
  children: Child[];
  activeChild: Child | null;
  activeChildId: string | null;
}> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data } = await supabase
    .from("children")
    .select("*")
    .order("created_at", { ascending: true });

  const list = (data ?? []) as Child[];
  if (list.length === 0) return { children: [], activeChild: null, activeChildId: null };

  const cookieId = cookieStore.get(COOKIE_NAME)?.value ?? null;
  const matched = cookieId ? list.find((c) => c.id === cookieId) ?? null : null;

  // Fall back to first child when cookie is absent or stale — no cookie.set() here.
  const activeChild = matched ?? list[0];

  return { children: list, activeChild, activeChildId: activeChild.id };
}

// Convenience helper used by requireActiveChild() in pages.
export async function getActiveChild(): Promise<Child | null> {
  const { activeChild } = await getChildrenWithActive();
  return activeChild;
}
