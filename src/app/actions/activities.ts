"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin } from "@/lib/auth";

function parseActivityForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const frequencyType = String(formData.get("frequencyType") ?? "DAILY");

  const weekDays =
    frequencyType === "WEEKLY_DAYS"
      ? formData
          .getAll("weekDays")
          .map(String)
          .filter((s) => s !== "")
          .join(",")
      : null;

  const str = (name: string) => {
    const v = String(formData.get(name) ?? "").trim();
    return v === "" ? null : v;
  };

  return {
    title,
    description: str("description"),
    instructions: str("instructions"),
    priority: String(formData.get("priority") ?? "MEDIUM"),
    frequencyType,
    weekDays,
    recommendedTime: str("recommendedTime"),
    deadlineTime: str("deadlineTime"),
    categoryId: str("categoryId"),
    assignedUserId: str("assignedUserId"),
  };
}

function parseLinks(formData: FormData) {
  const titles = formData.getAll("linkTitle").map(String);
  const urls = formData.getAll("linkUrl").map(String);
  const links: { title: string; url: string }[] = [];
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i].trim();
    if (!url) continue;
    links.push({ title: titles[i]?.trim() || url, url });
  }
  return links;
}

export async function createActivity(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  const user = await requireUser();
  const data = parseActivityForm(formData);
  if (!data.title) return { error: "O título é obrigatório." };

  await prisma.activity.create({
    data: {
      ...data,
      createdById: user.id,
      links: { create: parseLinks(formData) },
    },
  });

  revalidatePath("/atividades");
  redirect("/atividades");
}

export async function updateActivity(
  _prev: { error?: string } | undefined,
  formData: FormData
) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const data = parseActivityForm(formData);
  if (!data.title) return { error: "O título é obrigatório." };

  await prisma.$transaction([
    prisma.activityLink.deleteMany({ where: { activityId: id } }),
    prisma.activity.update({
      where: { id },
      data: { ...data, links: { create: parseLinks(formData) } },
    }),
  ]);

  revalidatePath("/atividades");
  redirect("/atividades");
}

export async function toggleActivity(id: string) {
  await requireUser();
  const activity = await prisma.activity.findUnique({ where: { id } });
  if (!activity) return;
  await prisma.activity.update({
    where: { id },
    data: { isActive: !activity.isActive },
  });
  revalidatePath("/atividades");
}

export async function deleteActivity(id: string) {
  await requireAdmin();
  await prisma.activity.delete({ where: { id } });
  revalidatePath("/atividades");
}
