import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { FREQUENCIES, WEEK_DAYS } from "@/lib/constants";
import { PriorityBadge } from "@/components/badges";
import { toggleActivity, deleteActivity } from "@/app/actions/activities";

export const dynamic = "force-dynamic";

function frequencyLabel(a: { frequencyType: string; weekDays: string | null }) {
  if (a.frequencyType === "WEEKLY_DAYS" && a.weekDays) {
    return a.weekDays
      .split(",")
      .map((d) => WEEK_DAYS[parseInt(d, 10)]?.slice(0, 3))
      .filter(Boolean)
      .join(", ");
  }
  return FREQUENCIES[a.frequencyType as keyof typeof FREQUENCIES] ?? a.frequencyType;
}

export default async function AtividadesPage() {
  const user = await requireUser();
  const activities = await prisma.activity.findMany({
    orderBy: [{ isActive: "desc" }, { title: "asc" }],
    include: { category: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Atividades</h1>
          <p className="text-sm text-dim">
            Tarefas que compõem a rotina operacional
          </p>
        </div>
        <Link
          href="/atividades/nova"
          className="rounded-lg bg-neon px-4 py-2 text-sm font-semibold text-ink transition hover:bg-neon-soft"
        >
          + Nova atividade
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-2xl border border-hairline bg-surface p-10 text-center">
          <p className="text-dim">
            Nenhuma atividade cadastrada ainda. Crie a primeira para gerar o
            checklist diário.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-dim">
                <th className="px-4 py-3">Atividade</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Prioridade</th>
                <th className="px-4 py-3">Frequência</th>
                <th className="px-4 py-3">Horário</th>
                <th className="px-4 py-3">Situação</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {activities.map((a) => (
                <tr key={a.id} className={a.isActive ? "" : "opacity-50"}>
                  <td className="px-4 py-3 font-medium">{a.title}</td>
                  <td className="px-4 py-3 text-dim">
                    {a.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={a.priority} />
                  </td>
                  <td className="px-4 py-3 text-dim">
                    {frequencyLabel(a)}
                  </td>
                  <td className="px-4 py-3 text-dim">
                    {a.recommendedTime ?? "—"}
                    {a.deadlineTime && ` / até ${a.deadlineTime}`}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        a.isActive
                          ? "bg-neon/15 text-neon ring-1 ring-neon/25"
                          : "bg-white/5 text-dim ring-1 ring-white/10"
                      }`}
                    >
                      {a.isActive ? "Ativa" : "Inativa"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/atividades/${a.id}`}
                        className="font-medium text-neon hover:underline"
                      >
                        Editar
                      </Link>
                      <form action={toggleActivity.bind(null, a.id)}>
                        <button
                          type="submit"
                          className="font-medium text-dim hover:text-zinc-100 hover:underline"
                        >
                          {a.isActive ? "Desativar" : "Ativar"}
                        </button>
                      </form>
                      {user.role === "ADMIN" && (
                        <form action={deleteActivity.bind(null, a.id)}>
                          <button
                            type="submit"
                            className="font-medium text-red-400 hover:underline"
                          >
                            Excluir
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
