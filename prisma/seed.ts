import "dotenv/config";
import path from "path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const dbPath = dbUrl.replace("file:", "");
const resolvedPath = path.isAbsolute(dbPath)
  ? dbPath
  : path.join(process.cwd(), dbPath.replace(/^\.\//, ""));

const adapter = new PrismaBetterSqlite3({ url: `file:${resolvedPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  await prisma.answerRecord.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.quizCheckpoint.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("admin123456", 10);
  const studentHash = await bcrypt.hash("student123456", 10);

  const admin = await prisma.user.create({
    data: {
      name: "系統管理員",
      email: "admin@example.com",
      passwordHash: adminHash,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  const student = await prisma.user.create({
    data: {
      name: "示範學員",
      email: "student@example.com",
      passwordHash: studentHash,
      role: "STUDENT",
      status: "ACTIVE",
    },
  });

  const course = await prisma.course.create({
    data: {
      title: "AI 基礎入門課程",
      description: "這是一堂 Demo 用的 AI 線上學習課程",
      status: "PUBLISHED",
      thumbnailUrl:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=225&fit=crop",
    },
  });

  const lesson = await prisma.lesson.create({
    data: {
      courseId: course.id,
      title: "第一課：什麼是 AI？",
      youtubeVideoId: "aircAruvnKk",
      orderIndex: 1,
      durationSeconds: 1200,
    },
  });

  await prisma.quizCheckpoint.createMany({
    data: [
      {
        lessonId: lesson.id,
        pauseTimeSeconds: 10,
        question: "AI 的全名是什麼？",
        optionA: "Artificial Intelligence",
        optionB: "Auto Internet",
        optionC: "Advanced Input",
        optionD: "Apple Interface",
        correctOption: "A",
        explanation: "AI 是 Artificial Intelligence，也就是人工智慧。",
      },
      {
        lessonId: lesson.id,
        pauseTimeSeconds: 25,
        question: "下列哪一項最接近 AI 的應用？",
        optionA: "紙本印刷",
        optionB: "智慧客服",
        optionC: "手動打字機",
        optionD: "傳統算盤",
        correctOption: "B",
        explanation: "智慧客服是 AI 在企業服務中常見的應用。",
      },
    ],
  });

  await prisma.enrollment.create({
    data: {
      userId: student.id,
      courseId: course.id,
    },
  });

  console.log("Seed completed!");
  console.log(`Admin: ${admin.email} / admin123456`);
  console.log(`Student: ${student.email} / student123456`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
