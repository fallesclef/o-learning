import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { CheckpointsManager } from "@/components/admin/checkpoints-manager";

export default async function CheckpointsPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      checkpoints: { orderBy: { pauseTimeSeconds: "asc" } },
    },
  });
  if (!lesson) notFound();

  return (
    <CheckpointsManager
      lessonId={lesson.id}
      lessonTitle={lesson.title}
      courseId={lesson.courseId}
      youtubeVideoId={lesson.youtubeVideoId}
      checkpoints={lesson.checkpoints}
    />
  );
}
