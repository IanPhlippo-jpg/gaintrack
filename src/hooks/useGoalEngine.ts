import * as React from "react";
import { useStore, type AppState } from "@/store/useStore";
import { currentStreak, dailyGoals, dayNutrition, longestStreak } from "@/lib/stats";
import { ACHIEVEMENTS } from "@/lib/gamification";
import { lastNDays, todayKey } from "@/lib/date";
import { workoutVolume } from "@/lib/calc";
import { dayPlanProgress, goalsForDay } from "@/lib/mealplan";

/** Voortgang (0..1) per badge, voor de ring rond vergrendelde badges */
export function achievementProgress(s: AppState): Record<string, number> {
  const streak = Math.max(currentStreak(s), longestStreak(s));
  const prs = s.workouts.reduce((a, w) => a + (w.prs?.length ?? 0), 0);
  const maxVolume = s.workouts.reduce((a, w) => Math.max(a, workoutVolume(w)), 0);
  const last7 = lastNDays(7);
  const proteinRun = last7.filter((d) => dayNutrition(s, d).protein >= goalsForDay(s, d).protein).length;
  const planRun = last7.filter((d) => { const p = dayPlanProgress(s, d); return !!p && p.total > 0 && p.done === p.total; }).length;
  const weighRun = lastNDays(14).filter((d) => s.weights.some((w) => w.day === d)).length;
  const f = (v: number, t: number) => Math.min(1, v / t);
  return {
    "first-meal": f(s.foodLog.length, 1),
    "first-workout": f(s.workouts.length, 1),
    "first-weight": f(s.weights.length, 1),
    "perfect-day": f(Object.keys(s.perfectDays).length, 1),
    "streak-3": f(streak, 3),
    "streak-7": f(streak, 7),
    "streak-30": f(streak, 30),
    "workouts-10": f(s.workouts.length, 10),
    "workouts-50": f(s.workouts.length, 50),
    "first-pr": f(prs, 1),
    "pr-10": f(prs, 10),
    "volume-10t": f(maxVolume, 10000),
    "protein-7": f(proteinRun, 7),
    "weigh-14": f(weighRun, 14),
    "plan-week": f(planRun, 7),
    "meals-100": f(s.foodLog.length, 100),
  };
}

/**
 * Bewaakt na elke wijziging: perfecte dag en badges.
 * De store-acties zijn idempotent, dus dit mag vaak draaien.
 */
export function useGoalEngine() {
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const run = () => {
      const s = useStore.getState();
      if (!s.onboarded) return;
      const today = todayKey();

      // perfecte dag
      if (!s.perfectDays[today] && dailyGoals(s, today).every((g) => g.done)) {
        s.markPerfectDay(today, currentStreak(s) + 1);
      }

      // badges
      const progress = achievementProgress(useStore.getState());
      for (const a of ACHIEVEMENTS) {
        if (!useStore.getState().achievements[a.id] && progress[a.id] >= 1) {
          useStore.getState().unlockAchievement(a.id, `${a.icon} ${a.name}`);
          break; // één badge per ronde, zodat de toasts niet over elkaar vallen
        }
      }
    };
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(run, 150);
    };
    schedule();
    const unsub = useStore.subscribe(schedule);
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);
}
