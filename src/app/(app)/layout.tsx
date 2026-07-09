import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { ROLES } from "@/lib/constants";
import { NavLinks } from "@/components/nav-links";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 flex w-60 flex-col border-r border-hairline bg-surface">
        <Link href="/" className="flex items-center gap-2 px-5 py-5">
          <span className="text-2xl">☄️</span>
          <span className="text-lg font-bold tracking-tight">Meteórico</span>
        </Link>

        <NavLinks isAdmin={user.role === "ADMIN"} />

        <div className="mt-auto m-3 flex items-center gap-3 rounded-xl bg-surface-2 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neon text-sm font-bold text-ink">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-dim">
              {ROLES[user.role as keyof typeof ROLES] ?? user.role}
            </p>
          </div>
          <form action={logout}>
            <button
              type="submit"
              title="Sair"
              className="rounded-lg px-2 py-1 text-dim transition hover:bg-white/5 hover:text-red-400"
            >
              ⏻
            </button>
          </form>
        </div>
      </aside>

      <main className="ml-60 flex-1 p-8">{children}</main>
    </div>
  );
}
