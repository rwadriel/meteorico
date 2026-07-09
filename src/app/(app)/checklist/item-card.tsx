"use client";

import { useState, useTransition } from "react";
import { setItemStatus, saveItemNotes } from "@/app/actions/checklist";
import { PriorityBadge, StatusBadge } from "@/components/badges";

type ItemProps = {
  id: string;
  status: string;
  computedStatus: string;
  notes: string | null;
  completedAt: string | null;
  completedByName: string | null;
  activity: {
    title: string;
    description: string | null;
    instructions: string | null;
    priority: string;
    recommendedTime: string | null;
    deadlineTime: string | null;
    categoryName: string | null;
    links: { title: string; url: string }[];
  };
};

export function ChecklistItemCard({ item }: { item: ItemProps }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(item.notes ?? "");
  const [skipReason, setSkipReason] = useState("");
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isDone = item.status === "DONE";
  const isSkipped = item.status === "SKIPPED";
  const finished = isDone || isSkipped;

  function toggleDone() {
    setError(null);
    startTransition(async () => {
      const res = await setItemStatus(item.id, isDone ? "PENDING" : "DONE");
      if (res?.error) setError(res.error);
    });
  }

  function confirmSkip() {
    setError(null);
    startTransition(async () => {
      const res = await setItemStatus(item.id, "SKIPPED", skipReason);
      if (res?.error) setError(res.error);
      else {
        setSkipping(false);
        setSkipReason("");
      }
    });
  }

  function persistNotes() {
    startTransition(async () => {
      await saveItemNotes(item.id, notes);
    });
  }

  return (
    <div
      className={`rounded-2xl border bg-surface ${
        item.computedStatus === "LATE"
          ? "border-red-500/30"
          : finished
            ? "border-hairline opacity-60"
            : "border-hairline"
      }`}
    >
      <div className="flex items-start gap-3 p-4">
        <button
          type="button"
          onClick={toggleDone}
          disabled={pending || isSkipped}
          title={isDone ? "Desfazer conclusão" : "Marcar como concluída"}
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
            isDone
              ? "border-neon bg-neon text-ink"
              : "border-zinc-600 text-transparent hover:border-neon"
          } ${isSkipped ? "cursor-not-allowed opacity-40" : ""}`}
        >
          ✓
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="w-full text-left"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`font-medium ${finished ? "text-dim line-through" : ""}`}
              >
                {item.activity.title}
              </span>
              <PriorityBadge priority={item.activity.priority} />
              <StatusBadge status={item.computedStatus} />
            </div>
            <p className="mt-0.5 text-xs text-dim">
              {item.activity.categoryName ?? "Sem categoria"}
              {item.activity.recommendedTime &&
                ` · recomendado ${item.activity.recommendedTime}`}
              {item.activity.deadlineTime &&
                ` · prazo ${item.activity.deadlineTime}`}
              {isDone &&
                item.completedAt &&
                ` · concluída às ${new Date(item.completedAt).toLocaleTimeString(
                  "pt-BR",
                  { hour: "2-digit", minute: "2-digit" }
                )}${item.completedByName ? ` por ${item.completedByName}` : ""}`}
            </p>
          </button>
        </div>

        {!finished && (
          <button
            type="button"
            onClick={() => setSkipping(!skipping)}
            disabled={pending}
            className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-dim hover:bg-white/5 hover:text-zinc-200"
          >
            Ignorar
          </button>
        )}
      </div>

      {skipping && (
        <div className="border-t border-hairline bg-amber-400/[0.06] p-4">
          <label className="mb-1 block text-xs font-medium text-zinc-300">
            Justificativa para ignorar (obrigatória)
          </label>
          <div className="flex gap-2">
            <input
              value={skipReason}
              onChange={(e) => setSkipReason(e.target.value)}
              className="flex-1 rounded-lg border border-hairline bg-surface-2 px-3 py-1.5 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none"
              placeholder="Ex.: painel fora do ar hoje"
            />
            <button
              type="button"
              onClick={confirmSkip}
              disabled={pending || !skipReason.trim()}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-amber-400 disabled:opacity-50"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="border-t border-hairline px-4 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {open && (
        <div className="space-y-3 border-t border-hairline p-4 text-sm">
          {item.activity.description && (
            <p className="text-zinc-300">{item.activity.description}</p>
          )}

          {item.activity.instructions && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-dim">
                Instruções
              </h4>
              <p className="whitespace-pre-line text-zinc-300">
                {item.activity.instructions}
              </p>
            </div>
          )}

          {item.activity.links.length > 0 && (
            <div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-dim">
                Links
              </h4>
              <ul className="space-y-0.5">
                {item.activity.links.map((l, i) => (
                  <li key={i}>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-neon hover:underline"
                    >
                      🔗 {l.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-dim">
              Observações
            </h4>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={persistNotes}
              rows={2}
              placeholder="Registre observações ou problemas encontrados..."
              className="w-full rounded-lg border border-hairline bg-surface-2 px-3 py-2 text-sm placeholder-zinc-600 focus:border-neon focus:outline-none"
            />
          </div>

          {isSkipped && item.notes && (
            <p className="text-xs text-amber-300">
              Justificativa registrada: {item.notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
