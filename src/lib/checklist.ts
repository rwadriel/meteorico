import { prisma } from "./prisma";
import { todayStr, weekDayOf } from "./dates";

/**
 * Garante que o checklist do dia existe, criando itens para toda atividade
 * ativa cuja recorrência cai na data. Também acrescenta itens de atividades
 * criadas depois da primeira geração do dia.
 */
export async function ensureChecklistForDate(dateStr: string) {
  const weekDay = weekDayOf(dateStr);

  const activities = await prisma.activity.findMany({
    where: { isActive: true },
  });

  const due = activities.filter((a) => {
    if (a.frequencyType === "DAILY") return true;
    if (a.frequencyType === "WEEKDAYS") return weekDay >= 1 && weekDay <= 5;
    if (a.frequencyType === "WEEKLY_DAYS") {
      const days = (a.weekDays ?? "")
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      return days.includes(weekDay);
    }
    return false;
  });

  const checklist = await prisma.dailyChecklist.upsert({
    where: { date: dateStr },
    create: { date: dateStr },
    update: {},
    include: { items: { select: { activityId: true } } },
  });

  const existing = new Set(checklist.items.map((i) => i.activityId));
  const missing = due.filter((a) => !existing.has(a.id));

  if (missing.length > 0) {
    await prisma.checklistItem.createMany({
      data: missing.map((a) => ({
        checklistId: checklist.id,
        activityId: a.id,
      })),
    });
  }

  return checklist.id;
}

export async function ensureTodayChecklist() {
  return ensureChecklistForDate(todayStr());
}
