"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";

export async function login(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) return { error: "Informe e-mail e senha." };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) return { error: "Credenciais inválidas." };

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "Credenciais inválidas." };

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
