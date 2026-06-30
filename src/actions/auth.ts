"use server";

import { redirect } from "next/navigation";
import { login as authLogin } from "@/lib/auth";
import { deleteSession } from "@/lib/session";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "請輸入帳號與密碼" };
  }

  const result = await authLogin(email, password);
  if (result.error) {
    return { error: result.error };
  }

  if (result.user?.role === "ADMIN") {
    redirect("/admin/dashboard");
  } else {
    redirect("/student/dashboard");
  }
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
