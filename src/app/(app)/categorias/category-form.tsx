"use client";

import { useActionState, useRef, useEffect } from "react";
import { createCategory } from "@/app/actions/categories";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState(
    createCategory,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-hairline bg-surface p-4"
    >
      <div className="min-w-48 flex-1">
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Nome
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Ex.: Monitoramento"
          className="w-full rounded-lg border border-hairline bg-surface-2 px-3 py-2 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none"
        />
      </div>
      <div className="min-w-64 flex-[2]">
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Descrição (opcional)
        </label>
        <input
          id="description"
          name="description"
          className="w-full rounded-lg border border-hairline bg-surface-2 px-3 py-2 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-neon px-4 py-2 text-sm font-semibold text-ink transition hover:bg-neon-soft disabled:opacity-50"
      >
        {pending ? "Criando..." : "Criar categoria"}
      </button>
      {state?.error && (
        <p className="w-full text-sm text-red-400">{state.error}</p>
      )}
    </form>
  );
}
