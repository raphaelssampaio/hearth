import { redirect } from "next/navigation";
import { getActiveChild } from "./actions/children-context";
import type { Child } from "@/types";

export async function requireActiveChild(): Promise<Child> {
  const child = await getActiveChild();
  if (!child) redirect("/settings/children");
  return child;
}
