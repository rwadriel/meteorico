import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { formatDateBR, formatDateTimeBR } from "@/lib/dates";
import { StatusBadge } from "@/components/badges";

export const dynamic = "force-dynamic";

export default async function HistoricoPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; de?: string; ate?: string }>;
}) {
  await requireUser();
  const { status, de, ate } = await searchParams;

  const items = await prisma.checklistItem.findMany({
    where: {
      ...(status ? { status } : {}),
      checklist: {
        date: {
          ...(de ? { gte: de } : {}),
          ...(ate ? { lte: ate } : {}),
        },
      },
    },
    include: {
      checklist: { select: { date: true } },
      activity: { select: { title: true, category: { select: { name: true } } } },
      completedBy: { select: { name: true } },
    },
    orderBy: [{ checklist: { date: "desc" } }, { updatedAt: "desc" }],
    take: 200,
  });

  const input =
    "rounded-lg border border-hairline bg-surface-2 px-3 py-1.5 text-sm focus:border-neon focus:outline-none";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Histórico de execução
        </h1>
        <p className="text-sm text-dim">
          Registro das atividades de cada dia (últimos 200 itens)
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-2xl border border-hairline bg-surface p-4">
        <div>
          <label htmlFor="de" className="mb-1 block text-xs font-medium text-dim">
            De
          </label>
          <input id="de" type="date" name="de" defaultValue={de ?? ""} className={input} />
        </div>
        <div>
          <label htmlFor="ate" className="mb-1 block text-xs font-medium text-dim">
            Até
          </label>
          <input id="ate" type="date" name="ate" defaultValue={ate ?? ""} className={input} />
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-xs font-medium text-dim">
            Status
          </label>
          <select id="status" name="status" defaultValue={status ?? ""} className={input}>
            <option value="">Todos</option>
            <option value="DONE">Concluída</option>
            <option value="PENDING">Pendente</option>
            <option value="SKIPPED">Ignorada</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-neon px-4 py-1.5 text-sm font-semibold text-ink transition hover:bg-neon-soft"
        >
          Filtrar
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-dim">
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Atividade</th>
              <th className="px-4 py-3">Categoria</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Concluída por</th>
              <th className="px-4 py-3">Quando</th>
              <th className="px-4 py-3">Observações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDateBR(i.checklist.date)}
                </td>
                <td className="px-4 py-3 font-medium">{i.activity.title}</td>
                <td className="px-4 py-3 text-dim">
                  {i.activity.category?.name ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={i.status} />
                </td>
                <td className="px-4 py-3 text-dim">
                  {i.completedBy?.name ?? "—"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-dim">
                  {i.completedAt ? formatDateTimeBR(i.completedAt) : "—"}
                </td>
                <td className="max-w-xs truncate px-4 py-3 text-dim">
                  {i.notes ?? "—"}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-dim">
                  Nenhum registro encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
