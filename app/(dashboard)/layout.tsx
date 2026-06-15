import { getChildren } from "@/lib/actions/children";
import { Sidebar } from "@/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const childrenData = await getChildren();

  return <Sidebar childrenData={childrenData}>{children}</Sidebar>;
}
