import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/db";
import { LessonViewer } from "@/components/student/lesson-viewer";

export default async function StudentLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      course: true,
      checkpoints: { orderBy: { pauseTimeSeconds: "asc" } },
    },
  });
  if (!lesson || lesson.course.status !== "PUBLISHED") notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: lesson.courseId,
      },
    },
  });
  if (!enrollment) notFound();

  const [answers, progress] = await Promise.all([
    prisma.answerRecord.findMany({
      where: { userId: session.userId, lessonId },
      select: { checkpointId: true },
    }),
    prisma.lessonProgress.findUnique({
      where: {
        userId_lessonId: { userId: session.userId, lessonId },
      },
    }),
  ]);

  return (
    <LessonViewer
      lesson={{
        id: lesson.id,
        title: lesson.title,
        youtubeVideoId: lesson.youtubeVideoId,
        courseId: lesson.courseId,
        course: { title: lesson.course.title },
      }}
      checkpoints={lesson.checkpoints}
      answeredIds={answers.map((a) => a.checkpointId)}
      initialProgress={progress?.lastWatchedSecond ?? 0}
    />
  );
}
