export const ROLES = {
  ADMIN: "Administrador",
  SUPERVISOR: "Supervisor",
  OPERATOR: "Operador",
} as const;

export const PRIORITIES = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
  CRITICAL: "Crítica",
} as const;

export const PRIORITY_ORDER: Record<string, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export const FREQUENCIES = {
  DAILY: "Diária",
  WEEKDAYS: "Dias úteis",
  WEEKLY_DAYS: "Dias da semana",
} as const;

export const STATUSES = {
  PENDING: "Pendente",
  DONE: "Concluída",
  LATE: "Atrasada",
  SKIPPED: "Ignorada",
} as const;

export const WEEK_DAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export type Role = keyof typeof ROLES;
export type Priority = keyof typeof PRIORITIES;
export type Frequency = keyof typeof FREQUENCIES;
export type Status = keyof typeof STATUSES;
