import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { LinkButton } from "@/components/ui/link-button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, PlayCircle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function StudentCoursePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: { userId: session.userId, courseId },
    },
  });
  if (!enrollment) notFound();

  const course = await prisma.course.findUnique({
    where: { id: courseId, status: "PUBLISHED" },
    include: {
      lessons: { orderBy: { orderIndex: "asc" } },
    },
  });
  if (!course) notFound();

  const progressRecords = await prisma.lessonProgress.findMany({
    where: {
      userId: session.userId,
      lessonId: { in: course.lessons.map((l) => l.id) },
    },
  });
  const progressMap = new Map(
    progressRecords.map((p) => [p.lessonId, p])
  );

  return (
    <div className="space-y-8">
      <LinkButton variant="ghost" size="sm" href="/student/dashboard">
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回我的課程
      </LinkButton>

      <div className="rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">{course.title}</h1>
        <p className="mt-2 text-slate-600">{course.description}</p>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold text-slate-900">課程影片</h2>
        <div className="space-y-3">
          {course.lessons.map((lesson) => {
            const progress = progressMap.get(lesson.id);
            return (
              <Card key={lesson.id}>
                <CardHeader className="flex flex-row items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                      {lesson.orderIndex}
                    </div>
                    <div>
                      <CardTitle className="text-base">{lesson.title}</CardTitle>
                      {progress?.isCompleted && (
                        <Badge variant="default" className="mt-1">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          已完成
                        </Badge>
                      )}
                    </div>
                  </div>
                  <LinkButton href={`/student/lessons/${lesson.id}`}>
                    <PlayCircle className="mr-2 h-4 w-4" />
                    觀看
                  </LinkButton>
                </CardHeader>
              </Card>
            );
          })}
          {course.lessons.length === 0 && (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                此課程尚無影片
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
