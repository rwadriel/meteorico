import { requireUser } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { Sidebar } from "@/components/sidebar";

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
    <div className="min-h-screen">
      <Sidebar
        user={{
          name: user.name,
          roleLabel: ROLES[user.role as keyof typeof ROLES] ?? user.role,
          initials,
          isAdmin: user.role === "ADMIN",
        }}
      />
      <main className="min-h-screen p-4 pt-20 md:ml-60 md:p-8">{children}</main>
    </div>
  );
}
