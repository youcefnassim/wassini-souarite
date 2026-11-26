import { redirect } from "next/navigation";
import { getSession } from "../../lib/auth";
import { getMessages } from "../../lib/store";
import AdminSidebar from "./components/AdminSidebar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard – americanadz",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/loginadmin");
  }

  const messages = await getMessages();
  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex">
      <AdminSidebar username={session.username} unreadCount={unreadCount} />
      <main className="flex-1 min-w-0 overflow-y-auto">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
