import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-2 text-4xl">☄️</div>
          <h1 className="text-2xl font-bold">Operação Meteórico</h1>
          <p className="text-sm text-dim">
            Centro de controle operacional
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
