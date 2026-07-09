import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ensureTodayChecklist } from "@/lib/checklist";
import { todayStr, formatDateBR, isPastDeadline } from "@/lib/dates";
import { PRIORITY_ORDER } from "@/lib/constants";
import { ChecklistItemCard } from "./item-card";

export const dynamic = "force-dynamic";

export default async function ChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; categoria?: string }>;
}) {
  await requireUser();
  const { status: statusFilter, categoria } = await searchParams;
  const checklistId = await ensureTodayChecklist();

  const items = await prisma.checklistItem.findMany({
    where: { checklistId },
    include: {
      activity: { include: { category: true, links: true } },
      completedBy: { select: { name: true } },
    },
  });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const withComputedStatus = items.map((i) => ({
    ...i,
    computedStatus:
      i.status === "PENDING" && isPastDeadline(i.activity.deadlineTime)
        ? "LATE"
        : i.status,
  }));

  const filtered = withComputedStatus
    .filter((i) => !statusFilter || i.computedStatus === statusFilter)
    .filter((i) => !categoria || i.activity.categoryId === categoria)
    .sort((a, b) => {
      const doneOrder =
        Number(a.status === "DONE" || a.status === "SKIPPED") -
        Number(b.status === "DONE" || b.status === "SKIPPED");
      if (doneOrder !== 0) return doneOrder;
      const p =
        (PRIORITY_ORDER[a.activity.priority] ?? 9) -
        (PRIORITY_ORDER[b.activity.priority] ?? 9);
      if (p !== 0) return p;
      return (a.activity.recommendedTime ?? "99:99").localeCompare(
        b.activity.recommendedTime ?? "99:99"
      );
    });

  const counts = {
    all: withComputedStatus.length,
    PENDING: withComputedStatus.filter((i) => i.computedStatus === "PENDING")
      .length,
    LATE: withComputedStatus.filter((i) => i.computedStatus === "LATE").length,
    DONE: withComputedStatus.filter((i) => i.computedStatus === "DONE").length,
    SKIPPED: withComputedStatus.filter((i) => i.computedStatus === "SKIPPED")
      .length,
  };

  const filterLink = (s?: string, c?: string) => {
    const params = new URLSearchParams();
    if (s) params.set("status", s);
    if (c) params.set("categoria", c);
    const q = params.toString();
    return `/checklist${q ? `?${q}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Checklist do dia</h1>
        <p className="text-sm text-dim">{formatDateBR(todayStr())}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            [undefined, `Todas (${counts.all})`],
            ["PENDING", `Pendentes (${counts.PENDING})`],
            ["LATE", `Atrasadas (${counts.LATE})`],
            ["DONE", `Concluídas (${counts.DONE})`],
            ["SKIPPED", `Ignoradas (${counts.SKIPPED})`],
          ] as const
        ).map(([s, label]) => (
          <a
            key={label}
            href={filterLink(s, categoria)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition ${
              statusFilter === s || (!statusFilter && !s)
                ? "bg-neon text-ink"
                : "bg-surface text-dim ring-1 ring-hairline hover:text-zinc-100"
            }`}
          >
            {label}
          </a>
        ))}

      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <a
            href={filterLink(statusFilter, undefined)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              !categoria
                ? "bg-zinc-100 text-ink"
                : "bg-surface text-dim ring-1 ring-hairline hover:text-zinc-100"
            }`}
          >
            Todas as categorias
          </a>
          {categories.map((c) => (
            <a
              key={c.id}
              href={filterLink(statusFilter, c.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                categoria === c.id
                  ? "bg-zinc-100 text-ink"
                  : "bg-surface text-dim ring-1 ring-hairline hover:text-zinc-100"
              }`}
            >
              {c.name}
            </a>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
          <p className="text-dim">
            {counts.all === 0
              ? "Nenhuma atividade programada para hoje. Cadastre atividades para gerar o checklist."
              : "Nenhuma atividade com esse filtro."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <ChecklistItemCard
              key={item.id}
              item={{
                id: item.id,
                status: item.status,
                computedStatus: item.computedStatus,
                notes: item.notes,
                completedAt: item.completedAt?.toISOString() ?? null,
                completedByName: item.completedBy?.name ?? null,
                activity: {
                  title: item.activity.title,
                  description: item.activity.description,
                  instructions: item.activity.instructions,
                  priority: item.activity.priority,
                  recommendedTime: item.activity.recommendedTime,
                  deadlineTime: item.activity.deadlineTime,
                  categoryName: item.activity.category?.name ?? null,
                  links: item.activity.links.map((l) => ({
                    title: l.title,
                    url: l.url,
                  })),
                },
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
