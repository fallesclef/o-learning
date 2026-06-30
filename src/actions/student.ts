"use server";

import { prisma } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import type { QuizOption } from "@/generated/prisma/client";

export async function submitAnswer(data: {
  lessonId: string;
  checkpointId: string;
  selectedOption: QuizOption;
}) {
  const session = await requireStudent();

  const lesson = await prisma.lesson.findUnique({
    where: { id: data.lessonId },
    include: { course: true },
  });
  if (!lesson) return { error: "課程不存在" };

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: lesson.courseId,
      },
    },
  });
  if (!enrollment) return { error: "無觀看權限" };

  const checkpoint = await prisma.quizCheckpoint.findUnique({
    where: { id: data.checkpointId },
  });
  if (!checkpoint || checkpoint.lessonId !== data.lessonId) {
    return { error: "測驗點不存在" };
  }

  const existing = await prisma.answerRecord.findUnique({
    where: {
      userId_checkpointId: {
        userId: session.userId,
        checkpointId: data.checkpointId,
      },
    },
  });
  if (existing) return { error: "已作答過此題" };

  const isCorrect = checkpoint.correctOption === data.selectedOption;

  await prisma.answerRecord.create({
    data: {
      userId: session.userId,
      courseId: lesson.courseId,
      lessonId: data.lessonId,
      checkpointId: data.checkpointId,
      selectedOption: data.selectedOption,
      isCorrect,
    },
  });

  return {
    isCorrect,
    explanation: checkpoint.explanation,
    correctOption: checkpoint.correctOption,
  };
}

export async function updateLessonProgress(data: {
  lessonId: string;
  lastWatchedSecond: number;
  isCompleted?: boolean;
}) {
  const session = await requireStudent();

  const lesson = await prisma.lesson.findUnique({
    where: { id: data.lessonId },
  });
  if (!lesson) return { error: "課程不存在" };

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: lesson.courseId,
      },
    },
  });
  if (!enrollment) return { error: "無觀看權限" };

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        userId: session.userId,
        lessonId: data.lessonId,
      },
    },
    create: {
      userId: session.userId,
      lessonId: data.lessonId,
      lastWatchedSecond: data.lastWatchedSecond,
      isCompleted: data.isCompleted ?? false,
      completedAt: data.isCompleted ? new Date() : null,
    },
    update: {
      lastWatchedSecond: data.lastWatchedSecond,
      ...(data.isCompleted !== undefined && {
        isCompleted: data.isCompleted,
        completedAt: data.isCompleted ? new Date() : null,
      }),
    },
  });

  return { success: true };
}
