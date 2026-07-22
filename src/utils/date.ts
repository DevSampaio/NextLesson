import { WeekDay } from "@/types/study";

const weekDayByIndex: WeekDay[] = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, amount: number): string {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function getWeekDay(dateKey: string): WeekDay {
  return weekDayByIndex[new Date(`${dateKey}T12:00:00`).getDay()];
}

export function formatShortDate(dateKey?: string): string {
  if (!dateKey) {
    return "Sem prazo";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short"
  }).format(new Date(`${dateKey}T12:00:00`));
}

export function isDueToday(dateKey?: string): boolean {
  return dateKey === todayKey();
}

export function daysUntil(dateKey?: string): number | null {
  if (!dateKey) {
    return null;
  }

  const today = new Date(`${todayKey()}T12:00:00`).getTime();
  const target = new Date(`${dateKey}T12:00:00`).getTime();
  return Math.round((target - today) / 86400000);
}
