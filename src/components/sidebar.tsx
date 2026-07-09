"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NavLinks } from "./nav-links";
import { logout } from "@/app/actions/auth";

type SidebarUser = {
  name: string;
  roleLabel: string;
  initials: string;
  isAdmin: boolean;
};

function SidebarInner({
  user,
  onNav,
}: {
  user: SidebarUser;
  onNav?: () => void;
}) {
  return (
    <>
      <Link
        href="/"
        onClick={onNav}
        className="flex items-center gap-2 px-5 py-5"
      >
        <span className="text-2xl">☄️</span>
        <span className="text-lg font-bold tracking-tight">Meteórico</span>
      </Link>

      <NavLinks isAdmin={user.isAdmin} />

      <div className="mt-auto m-3 flex items-center gap-3 rounded-xl bg-surface-2 p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neon text-sm font-bold text-ink">
          {user.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-dim">{user.roleLabel}</p>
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
    </>
  );
}

export function Sidebar({ user }: { user: SidebarUser }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Fecha a gaveta ao trocar de página no mobile
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Barra lateral fixa — desktop */}
      <aside className="fixed inset-y-0 hidden w-60 flex-col border-r border-hairline bg-surface md:flex">
        <SidebarInner user={user} />
      </aside>

      {/* Barra superior — mobile */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-hairline bg-surface px-4 md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">☄️</span>
          <span className="font-bold tracking-tight">Meteórico</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          className="rounded-lg p-2 text-zinc-200 hover:bg-white/5"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </header>

      {/* Gaveta + fundo — mobile */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-hairline bg-surface">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-dim hover:bg-white/5 hover:text-zinc-100"
            >
              ✕
            </button>
            <SidebarInner user={user} onNav={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
