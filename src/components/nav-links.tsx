"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/checklist", label: "Checklist do dia", icon: "✅" },
  { href: "/atividades", label: "Atividades", icon: "🗂️" },
  { href: "/categorias", label: "Categorias", icon: "🏷️" },
  { href: "/historico", label: "Histórico", icon: "🕓" },
];

const adminLinks = [{ href: "/usuarios", label: "Usuários", icon: "👥" }];

export function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const all = isAdmin ? [...links, ...adminLinks] : links;

  return (
    <nav className="flex flex-col gap-1 px-3">
      {all.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-neon text-ink"
                : "text-dim hover:bg-surface-2 hover:text-zinc-100"
            }`}
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
