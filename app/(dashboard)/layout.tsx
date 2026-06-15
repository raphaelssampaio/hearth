import { getChildrenWithActive } from "@/lib/actions/children-context";
import { Sidebar } from "@/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { children: childrenData, activeChild } = await getChildrenWithActive();

  return (
    <Sidebar childrenData={childrenData} activeChild={activeChild}>
      {children}
    </Sidebar>
  );
}
