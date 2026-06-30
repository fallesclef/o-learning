import { prisma } from "@/lib/db";
import { UsersManager } from "@/components/admin/users-manager";

export default async function UsersPage() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, status: true },
  });

  return <UsersManager students={students} />;
}
