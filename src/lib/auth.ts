import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { Role } from "@/generated/prisma/client";
import { createSession, getSession, type SessionPayload } from "@/lib/session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { error: "帳號或密碼錯誤" };
  if (user.status === "DISABLED") return { error: "此帳號已停用" };

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return { error: "帳號或密碼錯誤" };

  const session: SessionPayload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
  await createSession(session);
  return { user: session };
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireRole(role: Role) {
  const session = await requireAuth();
  if (session.role !== role) throw new Error("FORBIDDEN");
  return session;
}

export async function requireAdmin() {
  return requireRole("ADMIN");
}

export async function requireStudent() {
  return requireRole("STUDENT");
}

export async function checkEnrollment(userId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  return !!enrollment;
}
