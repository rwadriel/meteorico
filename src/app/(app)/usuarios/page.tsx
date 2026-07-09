import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { toggleUser } from "@/app/actions/users";
import { UserForm } from "./user-form";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const admin = await requireAdmin();
  const users = await prisma.user.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
        <p className="text-sm text-dim">
          Gerencie quem acessa o sistema e com qual perfil
        </p>
      </div>

      <UserForm />

      <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-dim">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">Perfil</th>
              <th className="px-4 py-3">Situação</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {users.map((u) => (
              <tr key={u.id} className={u.isActive ? "" : "opacity-50"}>
                <td className="px-4 py-3 font-medium">
                  {u.name}
                  {u.id === admin.id && (
                    <span className="ml-2 text-xs text-dim">(você)</span>
                  )}
                </td>
                <td className="px-4 py-3 text-dim">{u.email}</td>
                <td className="px-4 py-3 text-dim">
                  {ROLES[u.role as keyof typeof ROLES] ?? u.role}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.isActive
                        ? "bg-neon/15 text-neon ring-1 ring-neon/25"
                        : "bg-white/5 text-dim ring-1 ring-white/10"
                    }`}
                  >
                    {u.isActive ? "Ativo" : "Inativo"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.id !== admin.id && (
                    <form action={toggleUser.bind(null, u.id)} className="inline">
                      <button
                        type="submit"
                        className="font-medium text-dim hover:text-zinc-100 hover:underline"
                      >
                        {u.isActive ? "Desativar" : "Ativar"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
