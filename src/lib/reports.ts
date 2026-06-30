import { prisma } from "@/lib/db";

export interface StudentCourseReport {
  userId: string;
  userName: string;
  courseId: string;
  courseName: string;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  score: number;
  watchProgress: number;
  isCompleted: boolean;
}

export async function getCourseQuestionCount(courseId: string) {
  const lessons = await prisma.lesson.findMany({
    where: { courseId },
    select: { id: true },
  });
  const lessonIds = lessons.map((l) => l.id);
  return prisma.quizCheckpoint.count({
    where: { lessonId: { in: lessonIds } },
  });
}

export async function getStudentCourseReport(
  userId: string,
  courseId: string
): Promise<StudentCourseReport | null> {
  const [user, course, enrollments] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.course.findUnique({
      where: { id: courseId },
      include: {
        lessons: {
          include: { checkpoints: true },
          orderBy: { orderIndex: "asc" },
        },
      },
    }),
    prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    }),
  ]);

  if (!user || !course || !enrollments) return null;

  const checkpointIds = course.lessons.flatMap((l) =>
    l.checkpoints.map((c) => c.id)
  );
  const totalQuestions = checkpointIds.length;

  const answers = await prisma.answerRecord.findMany({
    where: { userId, courseId },
  });

  const answeredCount = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const score =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const lessonIds = course.lessons.map((l) => l.id);
  const progressRecords = await prisma.lessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds } },
  });

  const totalLessons = course.lessons.length;
  const completedLessons = progressRecords.filter((p) => p.isCompleted).length;
  const watchProgress =
    totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

  const isCompleted =
    totalLessons > 0 && completedLessons === totalLessons;

  return {
    userId,
    userName: user.name,
    courseId,
    courseName: course.title,
    totalQuestions,
    answeredCount,
    correctCount,
    score,
    watchProgress,
    isCompleted,
  };
}

export async function getAllReports(): Promise<StudentCourseReport[]> {
  const enrollments = await prisma.enrollment.findMany({
    include: {
      user: true,
      course: true,
    },
  });

  const reports: StudentCourseReport[] = [];
  for (const enrollment of enrollments) {
    const report = await getStudentCourseReport(
      enrollment.userId,
      enrollment.courseId
    );
    if (report) reports.push(report);
  }
  return reports;
}

export async function getCourseDetailReport(courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      lessons: {
        include: {
          checkpoints: { orderBy: { pauseTimeSeconds: "asc" } },
        },
        orderBy: { orderIndex: "asc" },
      },
      enrollments: {
        include: { user: true },
      },
    },
  });

  if (!course) return null;

  const checkpointIds = course.lessons.flatMap((l) =>
    l.checkpoints.map((c) => c.id)
  );
  const totalQuestions = checkpointIds.length;
  const totalLessons = course.lessons.length;

  const studentReports = await Promise.all(
    course.enrollments.map(async (enrollment) => {
      const { user } = enrollment;
      const answers = await prisma.answerRecord.findMany({
        where: { userId: user.id, courseId },
        include: { checkpoint: true },
      });

      const correctCount = answers.filter((a) => a.isCorrect).length;
      const score =
        totalQuestions > 0
          ? Math.round((correctCount / totalQuestions) * 100)
          : 0;

      const progressRecords = await prisma.lessonProgress.findMany({
        where: {
          userId: user.id,
          lessonId: { in: course.lessons.map((l) => l.id) },
        },
      });

      const completedLessons = progressRecords.filter(
        (p) => p.isCompleted
      ).length;
      const completionRate =
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0;

      return {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        answeredCount: answers.length,
        correctCount,
        score,
        completionRate,
        isCompleted: totalLessons > 0 && completedLessons === totalLessons,
        answers: answers.map((a) => ({
          checkpointId: a.checkpointId,
          question: a.checkpoint.question,
          selectedOption: a.selectedOption,
          isCorrect: a.isCorrect,
          answeredAt: a.answeredAt,
        })),
      };
    })
  );

  return {
    course,
    totalQuestions,
    totalLessons,
    studentReports,
  };
}

export async function getAdminDashboardStats() {
  const [courseCount, studentCount, answerCount, enrollments] =
    await Promise.all([
      prisma.course.count(),
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.answerRecord.count(),
      prisma.enrollment.findMany(),
    ]);

  let totalScore = 0;
  let scoreCount = 0;
  for (const enrollment of enrollments) {
    const report = await getStudentCourseReport(
      enrollment.userId,
      enrollment.courseId
    );
    if (report && report.totalQuestions > 0) {
      totalScore += report.score;
      scoreCount++;
    }
  }

  const averageScore =
    scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;

  return {
    courseCount,
    studentCount,
    answerCount,
    averageScore,
  };
}
