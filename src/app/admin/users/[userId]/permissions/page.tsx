import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PermissionsForm } from "@/components/admin/permissions-form";

export default async function UserPermissionsPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const user = await prisma.user.findUnique({
    where: { id: userId, role: "STUDENT" },
    include: {
      enrollments: { select: { courseId: true } },
    },
  });
  if (!user) notFound();

  const courses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { title: "asc" },
    select: { id: true, title: true },
  });

  return (
    <PermissionsForm
      userId={user.id}
      userName={user.name}
      courses={courses}
      enrolledIds={user.enrollments.map((e) => e.courseId)}
    />
  );
}
