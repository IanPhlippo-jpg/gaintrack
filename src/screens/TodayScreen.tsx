import { motion } from "motion/react";
import * as React from "react";
import { Check, ChevronRight, Droplets, Flame, Play, Scale, Utensils } from "lucide-react";
import { PageHeader, Section } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar";
import { WeeklyBars } from "@/components/ui/weekly-bars";
import { CoinPill, PetDrawer, StatBar, usePet } from "@/screens/PetDrawer";
import { PetAvatar } from "@/components/pet/PetAvatar";
import { moodOf, petNeed, stageOf } from "@/lib/shop";
import { useStore } from "@/store/useStore";
import { useNav } from "@/App";
import { coinBalance, currentStreak, dailyGoals, routinesForDay } from "@/lib/stats";
import { motivation } from "@/lib/gamification";
import { checkedItems, dayPlanProgress, menuTotals } from "@/lib/mealplan";
import { fmtDay, shiftKey, todayKey, WEEKDAYS_NL, weekdayOf, weekStartKey } from "@/lib/date";
import { cn } from "@/lib/utils";

export function TodayScreen() {
  const state = useStore();
  const { go } = useNav();
  const today = todayKey();
  const goals = dailyGoals(state, today);
  const doneCount = goals.filter((g) => g.done).length;
  const pct = (doneCount / goals.length) * 100;
  const streak = currentStreak(state);
  const [petOpen, setPetOpen] = React.useState(false);
  const pet = usePet();
  const coins = coinBalance(state);
  const plan = dayPlanProgress(state, today);
  const ticked = checkedItems(state, today);
  const nextItems = plan ? plan.menu.items.filter((i) => !ticked.has(i.id)).slice(0, 3) : [];
  const planned = routinesForDay(state, today);
  const firstName = state.profile.name.split(" ")[0] || "Atleet";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Goeiemorgen" : hour < 18 ? "Goeiemiddag" : "Goeienavond";

  // Huidige week van maandag tot zondag. Een dag zonder enige registratie staat op 0 %;
  // een rustdag telt pas als "gehaald" zodra er die dag iets gelogd is. Toekomstige dagen zijn gedimd.
  const monday = weekStartKey(today);
  const week = Array.from({ length: 7 }, (_, i) => shiftKey(monday, i)).map((d) => {
    const future = d > today;
    const logged = state.foodLog.some((e) => e.day === d) || (state.water[d] ?? 0) > 0 || state.weights.some((w) => w.day === d) || state.workouts.some((w) => w.day === d && w.endedAt);
    const g = dailyGoals(state, d);
    const v = future || !logged ? 0 : (g.filter((x) => x.done).length / g.length) * 100;
    return { day: WEEKDAYS_NL[weekdayOf(d)], value: v, highlight: d === today, muted: future, label: state.perfectDays[d] ? "★" : undefined };
  });

  return (
    <div className="short:grid short:grid-cols-2 short:items-start short:gap-x-2">
      <PageHeader title={`${greeting}, ${firstName}`} subtitle={fmtDay(today)} className="short:col-span-2" />

      {/* Dagdoelen in één oogopslag */}
      <Section>
        <Card className="relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/15 blur-3xl" />
          <div className="flex items-center gap-4">
            <AnimatedCircularProgressBar value={pct} gaugePrimaryColor="var(--primary)" gaugeSecondaryColor="var(--muted)" className="size-24 text-xl" strokeWidth={9}>
              <span className="text-2xl font-extrabold leading-none tabular-nums">{doneCount}/{goals.length}</span>
              <span className="text-[10px] font-semibold uppercase text-muted-foreground">doelen</span>
            </AnimatedCircularProgressBar>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-bold leading-snug">{motivation(pct, streak)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold", streak > 0 ? "bg-chart-2/20 text-chart-2" : "bg-muted text-muted-foreground")}>
                  <Flame className="size-3" /> {streak} {streak === 1 ? "dag" : "dagen"} streak
                </span>
                <CoinPill amount={coins} />
              </div>
            </div>
          </div>
        </Card>
      </Section>

      {/* Voedingsschema van vandaag */}
      <Section title="Voedingsschema" action={plan && plan.total > 0 ? <span className="text-xs font-semibold tabular-nums text-primary">{plan.done}/{plan.total} afgevinkt</span> : undefined}>
        <Card className="overflow-hidden">
          {plan && plan.total > 0 ? (
            <>
              <button type="button" onClick={() => go("voeding")} className="flex w-full items-center gap-3 p-3.5 pb-2 text-left active:bg-accent/50">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{plan.menu.name}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {Math.round(menuTotals(plan.menu.items.filter((i) => ticked.has(i.id))).kcal).toLocaleString("nl-BE")} / {Math.round(menuTotals(plan.menu.items).kcal).toLocaleString("nl-BE")} kcal gegeten
                  </p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
              <div className="mx-3.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${plan.pct}%` }} />
              </div>
              {nextItems.length > 0 ? (
                <ul className="px-2 pb-2 pt-1.5">
                  {nextItems.map((i) => (
                    <li key={i.id}>
                      <button type="button" role="checkbox" aria-checked={false} onClick={() => state.togglePlanItem(today, i)} className="flex w-full items-center gap-3 rounded-xl px-1.5 py-2 text-left active:bg-accent/50">
                        <span className="size-6 shrink-0 rounded-full border-2 border-muted-foreground/40" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{i.name}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{i.grams} g</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2 p-3.5 text-sm font-semibold text-primary"><Check className="size-4" strokeWidth={3} /> Alles van vandaag afgevinkt</p>
              )}
            </>
          ) : (
            <button type="button" onClick={() => go("voeding")} className="flex w-full items-center gap-3 p-3.5 text-left active:bg-accent/50">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-xl" aria-hidden>📋</div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Geen menu voor vandaag</p>
                <p className="text-xs text-muted-foreground">Maak je voedingsschema onder Voeding › Schema. Je dagdoelen volgen dan het menu.</p>
              </div>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          )}
        </Card>
      </Section>

      {/* Diertje */}
      <Section title="Je diertje">
        <Card className="overflow-hidden">
          <button type="button" onClick={() => setPetOpen(true)} className="flex w-full items-center gap-3 p-3.5 text-left active:bg-accent/50">
            {pet ? (
              <>
                <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-primary/10">
                  <PetAvatar pet={pet} mood={moodOf(pet)} className="size-[76px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {pet.name} <span className="text-xs font-medium text-muted-foreground">· {stageOf(pet.growth).stage.name}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{petNeed(pet)}</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <StatBar stat="food" value={pet.food} compact />
                    <StatBar stat="clean" value={pet.clean} compact />
                    <StatBar stat="fun" value={pet.fun} compact />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary/15 text-3xl" aria-hidden>🥚</div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Adopteer een diertje</p>
                  <p className="text-xs text-muted-foreground">Verdien coins met je schema en trainingen en laat het groot worden.</p>
                </div>
              </>
            )}
            <div className="flex flex-col items-end gap-2">
              <CoinPill amount={coins} />
              <ChevronRight className="size-4 text-muted-foreground" />
            </div>
          </button>
        </Card>
      </Section>
      <PetDrawer open={petOpen} onClose={() => setPetOpen(false)} />

      {/* Dagdoelen */}
      <Section title={`Dagdoelen ${doneCount}/${goals.length}`}>
        <Card className="divide-y divide-border">
          {goals.map((g, i) => (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => go(g.id === "kcal" || g.id === "protein" || g.id === "water" ? "voeding" : g.id === "weight" ? "gewicht" : "training")}
              className="flex w-full items-center gap-3 p-3.5 text-left active:bg-accent/50"
            >
              <AnimatedCircularProgressBar value={g.pct} gaugePrimaryColor={g.done ? "var(--primary)" : "var(--chart-2)"} gaugeSecondaryColor="var(--muted)" className="size-12 text-base" strokeWidth={10}>
                <span className="text-lg leading-none">{g.done ? <Check className="size-5 text-primary" strokeWidth={3} /> : g.icon}</span>
              </AnimatedCircularProgressBar>
              <div className="min-w-0 flex-1">
                <p className={cn("font-semibold", g.done && "text-primary")}>{g.label}</p>
                <p className="truncate text-xs text-muted-foreground">{g.hint}</p>
              </div>
              <div className="text-right">
                {g.unit ? (
                  <p className="text-sm font-bold tabular-nums">
                    {g.value.toLocaleString("nl-BE", { maximumFractionDigits: g.unit === "l" ? 2 : 0 })}
                    <span className="text-xs font-medium text-muted-foreground">/{g.target.toLocaleString("nl-BE", { maximumFractionDigits: g.unit === "l" ? 2 : 0 })} {g.unit}</span>
                  </p>
                ) : (
                  <ChevronRight className="size-4 text-muted-foreground" />
                )}
              </div>
            </motion.button>
          ))}
        </Card>
        <div className="mt-3 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => state.addWater(today, 250)}>
            <Droplets className="size-4 text-chart-4" /> +0,25 l water
          </Button>
          <Button variant="secondary" className="flex-1" onClick={() => state.addWater(today, 500)}>
            <Droplets className="size-4 text-chart-4" /> +0,5 l water
          </Button>
        </div>
      </Section>

      {/* Snelle acties */}
      <Section title="Snel starten">
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => go("training")} className="flex flex-col items-start gap-2 rounded-2xl bg-primary p-3 text-left text-primary-foreground">
            <Play className="size-5" />
            <div>
              <p className="text-sm font-bold leading-tight">{state.activeWorkout ? "Training hervatten" : planned[0] ? planned[0].name.split(" (")[0] : "Vrije training"}</p>
              <p className="text-[11px] opacity-80">{state.activeWorkout ? "bezig" : planned[0] ? `${planned[0].exercises.length} oefeningen` : "start nu"}</p>
            </div>
          </button>
          <button type="button" onClick={() => go("voeding")} className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-3 text-left">
            <Utensils className="size-5 text-chart-2" />
            <div>
              <p className="text-sm font-bold leading-tight">Maaltijd</p>
              <p className="text-[11px] text-muted-foreground">loggen</p>
            </div>
          </button>
          <button type="button" onClick={() => go("gewicht")} className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-3 text-left">
            <Scale className="size-5 text-chart-4" />
            <div>
              <p className="text-sm font-bold leading-tight">Gewicht</p>
              <p className="text-[11px] text-muted-foreground">ingeven</p>
            </div>
          </button>
        </div>
      </Section>

      {/* Weekoverzicht */}
      <Section title="Deze week" action={<span className="text-xs text-muted-foreground">★ = perfecte dag</span>}>
        <Card className="p-3">
          <WeeklyBars data={week} />
        </Card>
      </Section>
    </div>
  );
}
