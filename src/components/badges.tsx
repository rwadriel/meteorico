import { PRIORITIES, STATUSES } from "@/lib/constants";

const priorityStyles: Record<string, string> = {
  LOW: "bg-white/5 text-zinc-400 ring-1 ring-white/10",
  MEDIUM: "bg-sky-400/10 text-sky-300 ring-1 ring-sky-400/20",
  HIGH: "bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20",
  CRITICAL: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25",
};

const statusStyles: Record<string, string> = {
  PENDING: "bg-white/5 text-zinc-400 ring-1 ring-white/10",
  DONE: "bg-neon/15 text-neon ring-1 ring-neon/25",
  LATE: "bg-red-500/15 text-red-300 ring-1 ring-red-500/25",
  SKIPPED: "bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20",
};

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        priorityStyles[priority] ?? priorityStyles.MEDIUM
      }`}
    >
      {PRIORITIES[priority as keyof typeof PRIORITIES] ?? priority}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        statusStyles[status] ?? statusStyles.PENDING
      }`}
    >
      {STATUSES[status as keyof typeof STATUSES] ?? status}
    </span>
  );
}
