"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin, hashPassword } from "@/lib/auth";
import type { CourseStatus } from "@/generated/prisma/client";

export async function createCourse(formData: FormData) {
  await requireAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const thumbnailUrl = (formData.get("thumbnailUrl") as string) || null;
  const status = formData.get("status") as CourseStatus;

  await prisma.course.create({
    data: { title, description, thumbnailUrl, status },
  });

  revalidatePath("/admin/courses");
  redirect("/admin/courses");
}

export async function updateCourse(courseId: string, formData: FormData) {
  await requireAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const thumbnailUrl = (formData.get("thumbnailUrl") as string) || null;
  const status = formData.get("status") as CourseStatus;

  await prisma.course.update({
    where: { id: courseId },
    data: { title, description, thumbnailUrl, status },
  });

  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${courseId}/edit`);
  redirect("/admin/courses");
}

export async function deleteCourse(courseId: string) {
  await requireAdmin();
  await prisma.course.delete({ where: { id: courseId } });
  revalidatePath("/admin/courses");
}

export async function createLesson(courseId: string, formData: FormData) {
  await requireAdmin();

  const title = formData.get("title") as string;
  const youtubeVideoId = formData.get("youtubeVideoId") as string;
  const orderIndex = parseInt(formData.get("orderIndex") as string, 10);

  await prisma.lesson.create({
    data: { courseId, title, youtubeVideoId, orderIndex },
  });

  revalidatePath(`/admin/courses/${courseId}/lessons`);
}

export async function updateLesson(lessonId: string, formData: FormData) {
  await requireAdmin();

  const title = formData.get("title") as string;
  const youtubeVideoId = formData.get("youtubeVideoId") as string;
  const orderIndex = parseInt(formData.get("orderIndex") as string, 10);

  const lesson = await prisma.lesson.update({
    where: { id: lessonId },
    data: { title, youtubeVideoId, orderIndex },
  });

  revalidatePath(`/admin/courses/${lesson.courseId}/lessons`);
}

export async function deleteLesson(lessonId: string, courseId: string) {
  await requireAdmin();
  await prisma.lesson.delete({ where: { id: lessonId } });
  revalidatePath(`/admin/courses/${courseId}/lessons`);
}

function parseTriggerSecond(formData: FormData) {
  const direct = formData.get("triggerAtSecond");
  if (direct !== null && direct !== "") {
    return parseInt(direct as string, 10);
  }
  const pauseTimeMinutes = parseInt(
    (formData.get("pauseTimeMinutes") as string) || "0",
    10
  );
  const pauseTimeSecondsPart = parseInt(
    (formData.get("pauseTimeSeconds") as string) || "0",
    10
  );
  return pauseTimeMinutes * 60 + pauseTimeSecondsPart;
}

export async function createCheckpoint(lessonId: string, formData: FormData) {
  await requireAdmin();

  const pauseTimeSeconds = parseTriggerSecond(formData);
  if (Number.isNaN(pauseTimeSeconds) || pauseTimeSeconds < 0) {
    return { error: "請輸入有效的出題秒數" };
  }

  const existing = await prisma.quizCheckpoint.findUnique({
    where: {
      lessonId_pauseTimeSeconds: { lessonId, pauseTimeSeconds },
    },
  });
  if (existing) {
    return { error: "同一秒數已存在測驗點" };
  }

  await prisma.quizCheckpoint.create({
    data: {
      lessonId,
      pauseTimeSeconds,
      question: formData.get("question") as string,
      optionA: formData.get("optionA") as string,
      optionB: formData.get("optionB") as string,
      optionC: formData.get("optionC") as string,
      optionD: formData.get("optionD") as string,
      correctOption: formData.get("correctOption") as "A" | "B" | "C" | "D",
      explanation: (formData.get("explanation") as string) || null,
    },
  });

  revalidatePath(`/admin/lessons/${lessonId}/checkpoints`);
  return { success: true };
}

export async function updateCheckpoint(
  checkpointId: string,
  lessonId: string,
  formData: FormData
) {
  await requireAdmin();

  const pauseTimeSeconds = parseTriggerSecond(formData);
  if (Number.isNaN(pauseTimeSeconds) || pauseTimeSeconds < 0) {
    return { error: "請輸入有效的出題秒數" };
  }

  const conflict = await prisma.quizCheckpoint.findFirst({
    where: {
      lessonId,
      pauseTimeSeconds,
      NOT: { id: checkpointId },
    },
  });
  if (conflict) {
    return { error: "同一秒數已存在測驗點" };
  }

  await prisma.quizCheckpoint.update({
    where: { id: checkpointId },
    data: {
      pauseTimeSeconds,
      question: formData.get("question") as string,
      optionA: formData.get("optionA") as string,
      optionB: formData.get("optionB") as string,
      optionC: formData.get("optionC") as string,
      optionD: formData.get("optionD") as string,
      correctOption: formData.get("correctOption") as "A" | "B" | "C" | "D",
      explanation: (formData.get("explanation") as string) || null,
    },
  });

  revalidatePath(`/admin/lessons/${lessonId}/checkpoints`);
  return { success: true };
}

export async function deleteCheckpoint(checkpointId: string, lessonId: string) {
  await requireAdmin();
  await prisma.quizCheckpoint.delete({ where: { id: checkpointId } });
  revalidatePath(`/admin/lessons/${lessonId}/checkpoints`);
}

export async function createStudent(formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const status = formData.get("status") as "ACTIVE" | "DISABLED";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "此 Email 已被使用" };

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      role: "STUDENT",
      status,
    },
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateStudent(userId: string, formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const status = formData.get("status") as "ACTIVE" | "DISABLED";

  const data: {
    name: string;
    email: string;
    status: "ACTIVE" | "DISABLED";
    passwordHash?: string;
  } = { name, email, status };

  if (password) {
    data.passwordHash = await hashPassword(password);
  }

  await prisma.user.update({ where: { id: userId }, data });
  revalidatePath("/admin/users");
  return { success: true };
}

export async function deleteStudent(userId: string) {
  await requireAdmin();
  await prisma.user.delete({ where: { id: userId, role: "STUDENT" } });
  revalidatePath("/admin/users");
}

export async function updateEnrollments(
  userId: string,
  courseIds: string[]
) {
  await requireAdmin();

  const publishedCourses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true },
  });
  const validIds = new Set(publishedCourses.map((c) => c.id));
  const filteredIds = courseIds.filter((id) => validIds.has(id));

  const current = await prisma.enrollment.findMany({
    where: { userId },
    select: { courseId: true },
  });
  const currentIds = new Set(current.map((e) => e.courseId));

  const toAdd = filteredIds.filter((id) => !currentIds.has(id));
  const toRemove = [...currentIds].filter((id) => !filteredIds.includes(id));

  await prisma.$transaction([
    ...toAdd.map((courseId) =>
      prisma.enrollment.create({ data: { userId, courseId } })
    ),
    ...toRemove.map((courseId) =>
      prisma.enrollment.delete({
        where: { userId_courseId: { userId, courseId } },
      })
    ),
  ]);

  revalidatePath(`/admin/users/${userId}/permissions`);
  return { success: true };
}
