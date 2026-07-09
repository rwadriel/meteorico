"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createActivity, updateActivity } from "@/app/actions/activities";
import { PRIORITIES, FREQUENCIES, WEEK_DAYS } from "@/lib/constants";

export type ActivityFormData = {
  id?: string;
  title?: string;
  description?: string | null;
  instructions?: string | null;
  priority?: string;
  frequencyType?: string;
  weekDays?: string | null;
  recommendedTime?: string | null;
  deadlineTime?: string | null;
  categoryId?: string | null;
  assignedUserId?: string | null;
  links?: { title: string; url: string }[];
};

type Option = { id: string; name: string };

export function ActivityForm({
  activity,
  categories,
  users,
}: {
  activity?: ActivityFormData;
  categories: Option[];
  users: Option[];
}) {
  const isEdit = Boolean(activity?.id);
  const action = isEdit ? updateActivity : createActivity;
  const [state, formAction, pending] = useActionState(action, undefined);
  const [frequency, setFrequency] = useState(
    activity?.frequencyType ?? "DAILY"
  );
  const [links, setLinks] = useState<{ title: string; url: string }[]>(
    activity?.links?.length ? activity.links : [{ title: "", url: "" }]
  );
  const selectedDays = new Set(
    (activity?.weekDays ?? "").split(",").filter(Boolean)
  );

  const input =
    "w-full rounded-lg border border-hairline bg-surface-2 px-3 py-2 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none";
  const label = "mb-1 block text-sm font-medium";

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-5 rounded-2xl border border-hairline bg-surface p-6"
    >
      {isEdit && <input type="hidden" name="id" value={activity!.id} />}

      <div>
        <label htmlFor="title" className={label}>
          Título *
        </label>
        <input
          id="title"
          name="title"
          required
          defaultValue={activity?.title ?? ""}
          className={input}
          placeholder="Ex.: Verificar painel de métricas"
        />
      </div>

      <div>
        <label htmlFor="description" className={label}>
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={activity?.description ?? ""}
          className={input}
        />
      </div>

      <div>
        <label htmlFor="instructions" className={label}>
          Instruções passo a passo
        </label>
        <textarea
          id="instructions"
          name="instructions"
          rows={4}
          defaultValue={activity?.instructions ?? ""}
          className={input}
          placeholder={"1. Acesse o link informado.\n2. Verifique os dados.\n3. Registre problemas nas observações."}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className={label}>
            Categoria
          </label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={activity?.categoryId ?? ""}
            className={input}
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="priority" className={label}>
            Prioridade
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue={activity?.priority ?? "MEDIUM"}
            className={input}
          >
            {Object.entries(PRIORITIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="frequencyType" className={label}>
            Frequência
          </label>
          <select
            id="frequencyType"
            name="frequencyType"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className={input}
          >
            {Object.entries(FREQUENCIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="assignedUserId" className={label}>
            Responsável padrão
          </label>
          <select
            id="assignedUserId"
            name="assignedUserId"
            defaultValue={activity?.assignedUserId ?? ""}
            className={input}
          >
            <option value="">Qualquer um</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {frequency === "WEEKLY_DAYS" && (
        <div>
          <span className={label}>Dias da semana</span>
          <div className="flex flex-wrap gap-3">
            {WEEK_DAYS.map((day, i) => (
              <label key={i} className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  name="weekDays"
                  value={i}
                  defaultChecked={selectedDays.has(String(i))}
                  className="rounded border-slate-300"
                />
                {day.slice(0, 3)}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="recommendedTime" className={label}>
            Horário recomendado
          </label>
          <input
            id="recommendedTime"
            name="recommendedTime"
            type="time"
            defaultValue={activity?.recommendedTime ?? ""}
            className={input}
          />
        </div>
        <div>
          <label htmlFor="deadlineTime" className={label}>
            Prazo limite
          </label>
          <input
            id="deadlineTime"
            name="deadlineTime"
            type="time"
            defaultValue={activity?.deadlineTime ?? ""}
            className={input}
          />
        </div>
      </div>

      <div>
        <span className={label}>Links relacionados</span>
        <div className="space-y-2">
          {links.map((l, i) => (
            <div key={i} className="flex gap-2">
              <input
                name="linkTitle"
                defaultValue={l.title}
                placeholder="Título"
                className={`${input} w-1/3`}
              />
              <input
                name="linkUrl"
                defaultValue={l.url}
                placeholder="https://..."
                className={input}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setLinks([...links, { title: "", url: "" }])}
          className="mt-2 text-sm font-medium text-neon hover:underline"
        >
          + Adicionar link
        </button>
      </div>

      {state?.error && (
        <p className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <div className="flex gap-3 border-t border-hairline pt-5">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-neon px-5 py-2 text-sm font-semibold text-ink transition hover:bg-neon-soft disabled:opacity-50"
        >
          {pending ? "Salvando..." : isEdit ? "Salvar alterações" : "Criar atividade"}
        </button>
        <Link
          href="/atividades"
          className="rounded-lg px-5 py-2 text-sm font-medium text-dim hover:bg-white/5 hover:text-zinc-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
