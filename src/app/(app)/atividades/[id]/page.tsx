import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ActivityForm } from "../activity-form";

export const dynamic = "force-dynamic";

export default async function EditarAtividadePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const [activity, categories, users] = await Promise.all([
    prisma.activity.findUnique({ where: { id }, include: { links: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!activity) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar atividade</h1>
        <p className="text-sm text-dim">{activity.title}</p>
      </div>
      <ActivityForm
        activity={{
          ...activity,
          links: activity.links.map((l) => ({ title: l.title, url: l.url })),
        }}
        categories={categories}
        users={users}
      />
    </div>
  );
}
