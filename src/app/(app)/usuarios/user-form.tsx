"use client";

import { useActionState, useRef, useEffect } from "react";
import { createUser } from "@/app/actions/users";
import { ROLES } from "@/lib/constants";

export function UserForm() {
  const [state, formAction, pending] = useActionState(createUser, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  const input =
    "w-full rounded-lg border border-hairline bg-surface-2 px-3 py-2 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none";

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-hairline bg-surface p-4"
    >
      <div className="min-w-40 flex-1">
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Nome
        </label>
        <input id="name" name="name" required className={input} />
      </div>
      <div className="min-w-52 flex-1">
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          E-mail
        </label>
        <input id="email" name="email" type="email" required className={input} />
      </div>
      <div className="min-w-36 flex-1">
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className={input}
        />
      </div>
      <div className="min-w-36">
        <label htmlFor="role" className="mb-1 block text-sm font-medium">
          Perfil
        </label>
        <select id="role" name="role" defaultValue="OPERATOR" className={input}>
          {Object.entries(ROLES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-neon px-4 py-2 text-sm font-semibold text-ink transition hover:bg-neon-soft disabled:opacity-50"
      >
        {pending ? "Criando..." : "Criar usuário"}
      </button>
      {state?.error && (
        <p className="w-full text-sm text-red-400">{state.error}</p>
      )}
    </form>
  );
}
