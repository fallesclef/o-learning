import Link from "next/link";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, PlayCircle } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: session.userId,
      course: { status: "PUBLISHED" },
    },
    include: {
      course: {
        include: {
          lessons: { orderBy: { orderIndex: "asc" } },
        },
      },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">我的課程</h1>
        <p className="text-slate-500">歡迎回來，{session.name}</p>
      </div>

      {enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <BookOpen className="mb-4 h-12 w-12 text-slate-300" />
            <p className="text-slate-500">目前沒有已授權的課程</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map(({ course }) => (
            <Card
              key={course.id}
              className="overflow-hidden transition-shadow hover:shadow-md"
            >
              {course.thumbnailUrl ? (
                <div
                  className="h-40 bg-cover bg-center"
                  style={{ backgroundImage: `url(${course.thumbnailUrl})` }}
                />
              ) : (
                <div className="flex h-40 items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
                  <BookOpen className="h-16 w-16 text-white/80" />
                </div>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {course.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-slate-500">
                  {course.lessons.length} 部影片
                </p>
                <LinkButton className="w-full" href={`/student/courses/${course.id}`}>
                  <PlayCircle className="mr-2 h-4 w-4" />
                  開始學習
                </LinkButton>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
