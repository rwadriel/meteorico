"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin } from "@/lib/auth";

export async function createCategory(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!name) return { error: "O nome é obrigatório." };

  const exists = await prisma.category.findUnique({ where: { name } });
  if (exists) return { error: "Já existe uma categoria com esse nome." };

  await prisma.category.create({ data: { name, description } });
  revalidatePath("/categorias");
  return {};
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/categorias");
}
