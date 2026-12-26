/**
 * Voedingsschema: dagmenu's die je per maand inplant (een menu per weekdag, met afwijkende dagen).
 * Afvinken zet het menu-item in je voedingslog, zodat de dagtotalen en dagdoelen altijd kloppen.
 * De dagdoelen voor kcal en macro's komen uit het menu van die dag; zonder menu gelden je profieldoelen.
 */
import type { AppState } from "@/store/useStore";
import type { DayMenu, Goals, MonthPlan, PlanItem } from "@/store/types";
import { weekdayOf } from "@/lib/date";
import { round } from "@/lib/utils";

export const monthKey = (day: string) => day.slice(0, 7);
export const emptyMonth = (): MonthPlan => ({ weekdays: [null, null, null, null, null, null, null], days: {} });

type PlanState = Pick<AppState, "menus" | "mealPlans">;

/** Het menu-id van een dag: eerst een afwijking voor die datum, anders het menu van die weekdag. */
export function menuIdForDay(s: PlanState, day: string): string | null {
  const plan = s.mealPlans[monthKey(day)];
  if (!plan) return null;
  if (day in plan.days) return plan.days[day];
  return plan.weekdays[weekdayOf(day)] ?? null;
}

export const menuForDay = (s: PlanState, day: string): DayMenu | null => {
  const id = menuIdForDay(s, day);
  return id ? s.menus.find((m) => m.id === id) ?? null : null;
};

export interface Totals { kcal: number; protein: number; carbs: number; fat: number }
export const menuTotals = (items: PlanItem[]): Totals =>
  items.reduce(
    (a, i) => ({ kcal: a.kcal + i.kcal, protein: round(a.protein + i.protein, 1), carbs: round(a.carbs + i.carbs, 1), fat: round(a.fat + i.fat, 1) }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );

/** Dagdoelen van een dag: kcal en macro's uit het schema als er een menu met inhoud gepland is. */
export function goalsForDay(s: PlanState & Pick<AppState, "goals">, day: string): Goals & { fromPlan: boolean } {
  const menu = menuForDay(s, day);
  if (!menu || menu.items.length === 0) return { ...s.goals, fromPlan: false };
  const t = menuTotals(menu.items);
  return { ...s.goals, kcal: Math.round(t.kcal), protein: Math.round(t.protein), carbs: Math.round(t.carbs), fat: Math.round(t.fat), fromPlan: true };
}

/** Welke menu-items van die dag al afgevinkt (gegeten) zijn. */
export function checkedItems(s: Pick<AppState, "foodLog">, day: string): Set<string> {
  const out = new Set<string>();
  for (const e of s.foodLog) if (e.day === day && e.planItemId) out.add(e.planItemId);
  return out;
}

export function dayPlanProgress(s: PlanState & Pick<AppState, "foodLog">, day: string) {
  const menu = menuForDay(s, day);
  if (!menu) return null;
  const done = checkedItems(s, day);
  const n = menu.items.filter((i) => done.has(i.id)).length;
  return { menu, done: n, total: menu.items.length, pct: menu.items.length ? (n / menu.items.length) * 100 : 0 };
}

/** Kleur per menu (op volgorde), voor de kalender. */
const MENU_COLORS = ["#8B7BE8", "#E8B04A", "#4FB8A8", "#E86F9A", "#5C9EE8", "#7FC46A", "#E8834A", "#B07BE8"];
export const menuColor = (s: Pick<AppState, "menus">, id: string | null | undefined) => {
  const i = id ? s.menus.findIndex((m) => m.id === id) : -1;
  return i < 0 ? "var(--muted)" : MENU_COLORS[i % MENU_COLORS.length];
};

export const MONTHS_NL = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
export const monthLabel = (month: string) => `${MONTHS_NL[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
export const shiftMonth = (month: string, n: number) => {
  const y = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7)) - 1 + n;
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export const daysInMonth = (month: string) => new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
export const monthDays = (month: string) => Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
