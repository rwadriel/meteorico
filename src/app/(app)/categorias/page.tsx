import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteCategory } from "@/app/actions/categories";
import { CategoryForm } from "./category-form";

export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const user = await requireUser();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { activities: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categorias</h1>
        <p className="text-sm text-dim">Agrupam as atividades da operação</p>
      </div>

      <CategoryForm />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-hairline bg-surface p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                {c.description && (
                  <p className="mt-0.5 text-sm text-dim">{c.description}</p>
                )}
                <p className="mt-1 text-xs text-neon">
                  {c._count.activities}{" "}
                  {c._count.activities === 1 ? "atividade" : "atividades"}
                </p>
              </div>
              {user.role === "ADMIN" && (
                <form action={deleteCategory.bind(null, c.id)}>
                  <button
                    type="submit"
                    className="text-xs font-medium text-red-400 hover:underline"
                  >
                    Excluir
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <p className="text-sm text-dim">Nenhuma categoria cadastrada.</p>
        )}
      </div>
    </div>
  );
}
