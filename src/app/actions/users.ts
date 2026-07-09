"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function createUser(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "OPERATOR");

  if (!name || !email || !password)
    return { error: "Preencha nome, e-mail e senha." };
  if (password.length < 6)
    return { error: "A senha deve ter pelo menos 6 caracteres." };

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { error: "Já existe um usuário com esse e-mail." };

  await prisma.user.create({
    data: { name, email, role, passwordHash: await bcrypt.hash(password, 10) },
  });

  revalidatePath("/usuarios");
  return {};
}

export async function toggleUser(id: string) {
  const admin = await requireAdmin();
  if (id === admin.id) return; // não desativa a si mesmo
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return;
  await prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
  });
  revalidatePath("/usuarios");
}

export async function resetPassword(
  _prev: { error?: string; ok?: boolean } | undefined,
  formData: FormData
) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < 6)
    return { error: "A senha deve ter pelo menos 6 caracteres." };

  await prisma.user.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  revalidatePath("/usuarios");
  return { ok: true };
}
