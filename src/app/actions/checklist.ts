"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export async function setItemStatus(
  itemId: string,
  status: "DONE" | "PENDING" | "SKIPPED",
  notes?: string
) {
  const user = await requireUser();

  const data: {
    status: string;
    notes?: string;
    completedAt: Date | null;
    completedById: string | null;
  } = {
    status,
    completedAt: status === "DONE" ? new Date() : null,
    completedById: status === "DONE" ? user.id : null,
  };

  if (notes !== undefined) data.notes = notes.trim() || undefined;

  if (status === "SKIPPED" && !notes?.trim()) {
    return { error: "Para ignorar uma atividade é preciso justificar." };
  }

  await prisma.checklistItem.update({ where: { id: itemId }, data });

  revalidatePath("/");
  revalidatePath("/checklist");
  return {};
}

export async function saveItemNotes(itemId: string, notes: string) {
  await requireUser();
  await prisma.checklistItem.update({
    where: { id: itemId },
    data: { notes: notes.trim() || null },
  });
  revalidatePath("/checklist");
  return {};
}
