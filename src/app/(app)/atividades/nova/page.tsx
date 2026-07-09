import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ActivityForm } from "../activity-form";

export const dynamic = "force-dynamic";

export default async function NovaAtividadePage() {
  await requireUser();
  const [categories, users] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nova atividade</h1>
        <p className="text-sm text-dim">
          Atividades ativas entram automaticamente no checklist dos dias em que
          se repetem.
        </p>
      </div>
      <ActivityForm categories={categories} users={users} />
    </div>
  );
}
