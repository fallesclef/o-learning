import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { StudentHeader } from "@/components/student/student-header";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "STUDENT") redirect("/admin/dashboard");

  return (
    <div className="min-h-screen bg-slate-50">
      <StudentHeader userName={session.name} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
