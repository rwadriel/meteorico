import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ensureTodayChecklist } from "@/lib/checklist";
import { todayStr, isPastDeadline, formatDateBR } from "@/lib/dates";
import { PriorityBadge } from "@/components/badges";
import { Gauge } from "@/components/gauge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const checklistId = await ensureTodayChecklist();

  const items = await prisma.checklistItem.findMany({
    where: { checklistId },
    include: { activity: { include: { category: true } } },
  });

  const total = items.length;
  const done = items.filter((i) => i.status === "DONE").length;
  const skipped = items.filter((i) => i.status === "SKIPPED").length;
  const pending = items.filter((i) => i.status === "PENDING");
  const late = pending.filter((i) => isPastDeadline(i.activity.deadlineTime));
  const criticalPending = pending.filter(
    (i) => i.activity.priority === "CRITICAL"
  );
  const progress =
    total > 0 ? Math.round(((done + skipped) / total) * 100) : 0;

  const recentChecklists = await prisma.dailyChecklist.findMany({
    where: { date: { lt: todayStr() } },
    orderBy: { date: "desc" },
    take: 7,
    include: { items: { select: { status: true } } },
  });

  const nextUp = pending
    .filter((i) => !isPastDeadline(i.activity.deadlineTime))
    .sort((a, b) =>
      (a.activity.recommendedTime ?? "99:99").localeCompare(
        b.activity.recommendedTime ?? "99:99"
      )
    )
    .slice(0, 6);

  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      {/* Cabeçalho com stats à direita */}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Meu painel
          </h1>
          <p className="mt-1 text-dim">
            Olá, {firstName} — vamos ter um dia produtivo!
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-4 sm:flex sm:w-auto sm:items-center sm:gap-6">
          <Stat label="Concluídas" value={String(done)} up />
          <Stat label="Progresso" value={`${progress}%`} up accent />
          <Stat label="Pendentes" value={String(pending.length)} />
          <Stat label="Atrasadas" value={String(late.length)} down />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Produtividade — gauge */}
        <section className="rounded-2xl border border-hairline bg-surface p-6">
          <h2 className="text-sm font-semibold text-dim">
            Produtividade de hoje
          </h2>
          <div className="mt-2 flex justify-center">
            <Gauge value={progress} caption="Operação do dia" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <MiniStat label="Total" value={total} />
            <MiniStat label="Feitas" value={done + skipped} tone="neon" />
            <MiniStat label="Restam" value={pending.length} />
          </div>
        </section>

        {/* Próximas atividades */}
        <section className="rounded-2xl border border-hairline bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-dim">
              Próximas atividades
            </h2>
            <Link
              href="/checklist"
              className="rounded-lg bg-neon px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-neon-soft"
            >
              Abrir checklist
            </Link>
          </div>
          {nextUp.length === 0 ? (
            <p className="mt-6 text-sm text-dim">
              Nenhuma atividade pendente. 🎉
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {nextUp.map((i) => (
                <li
                  key={i.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {i.activity.title}
                    </p>
                    <p className="text-xs text-dim">
                      {i.activity.category?.name ?? "Sem categoria"}
                      {i.activity.recommendedTime &&
                        ` · ${i.activity.recommendedTime}`}
                    </p>
                  </div>
                  <PriorityBadge priority={i.activity.priority} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Últimos dias */}
        <section className="rounded-2xl border border-hairline bg-surface p-6">
          <h2 className="text-sm font-semibold text-dim">Últimos dias</h2>
          {recentChecklists.length === 0 ? (
            <p className="mt-6 text-sm text-dim">
              Ainda não há histórico anterior.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentChecklists.map((c) => {
                const t = c.items.length;
                const d = c.items.filter(
                  (i) => i.status === "DONE" || i.status === "SKIPPED"
                ).length;
                const pct = t > 0 ? Math.round((d / t) * 100) : 0;
                return (
                  <li key={c.id} className="flex items-center gap-3">
                    <span className="w-16 shrink-0 text-xs text-dim">
                      {formatDateBR(c.date).slice(0, 5)}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={`h-full rounded-full ${
                          pct === 100 ? "bg-neon" : "bg-grape"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-medium">
                      {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {(late.length > 0 || criticalPending.length > 0) && (
        <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.07] p-5">
          <h2 className="mb-2 text-sm font-semibold text-red-300">⚠️ Alertas</h2>
          <ul className="space-y-1 text-sm text-red-200/90">
            {late.map((i) => (
              <li key={i.id}>
                Atrasada: <strong>{i.activity.title}</strong> (prazo{" "}
                {i.activity.deadlineTime})
              </li>
            ))}
            {criticalPending
              .filter((i) => !late.includes(i))
              .map((i) => (
                <li key={i.id}>
                  Crítica pendente: <strong>{i.activity.title}</strong>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  up,
  down,
  accent,
}: {
  label: string;
  value: string;
  up?: boolean;
  down?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="text-left sm:text-right">
      <p className="text-xs text-dim">{label}</p>
      <p
        className={`flex items-center justify-start gap-1 text-2xl font-bold sm:justify-end ${
          accent ? "text-neon" : "text-zinc-50"
        }`}
      >
        {value}
        {up && <span className="text-neon">↗</span>}
        {down && <span className="text-red-400">↘</span>}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "neon";
}) {
  return (
    <div className="rounded-xl bg-surface-2 py-2">
      <p
        className={`text-lg font-bold ${
          tone === "neon" ? "text-neon" : "text-zinc-50"
        }`}
      >
        {value}
      </p>
      <p className="text-[11px] text-dim">{label}</p>
    </div>
  );
}
