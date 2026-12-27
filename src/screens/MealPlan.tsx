/**
 * Voedingsschema: dagmenu's maken, per maand inplannen (menu per weekdag + afwijkende dagen),
 * het hele jaar vullen door een maand te kopiëren, en bekijken per dag, week, maand en jaar.
 * Afvinken zet het item in je voedingslog (zie store: togglePlanItem).
 */
import * as React from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { NumberStepper } from "@/components/ui/number-stepper";
import AnimatedTabs from "@/components/ui/animated-tabs";
import { EmptyState } from "@/components/page-header";
import { FoodPicker } from "@/screens/NutritionScreen";
import { useFoodMap } from "@/components/amount-input";
import { amountText, pieceLabel, pieceOf, piecesFor } from "@/lib/portion";
import { useStore, type AppState } from "@/store/useStore";
import { MEAL_TYPES, type DayMenu, type Food, type MealType, type PlanItem } from "@/store/types";
import {
  checkedItems, dayPlanProgress, menuColor, menuForDay, menuIdForDay, menuTotals, monthDays, monthKey, monthLabel, MONTHS_NL, shiftMonth,
} from "@/lib/mealplan";
import { fmtDay, shiftKey, todayKey, weekStartKey, weekdayOf, WEEKDAYS_NL } from "@/lib/date";
import { cn, round, uid } from "@/lib/utils";

type View = "dag" | "week" | "maand" | "jaar" | "menus";
/** Maandag eerst */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const fmtKcal = (n: number) => `${Math.round(n).toLocaleString("nl-BE")} kcal`;

/* ---------------- Afvinklijst ---------------- */

/** "2 crackers · " als het menu-item netjes in stuks uitkomt (naast de gram-teller), anders niets. */
function pieceText(grams: number, food: Food | undefined) {
  const piece = pieceOf(food);
  const c = piece ? piecesFor(piece, grams) : null;
  return piece && c !== null ? `${pieceLabel(c, piece.unit)} · ` : "";
}

export function PlanChecklist({ day, menu }: { day: string; menu: DayMenu }) {
  const foodLog = useStore((s) => s.foodLog);
  const toggle = useStore((s) => s.togglePlanItem);
  const checkAll = useStore((s) => s.checkPlanItems);
  const done = React.useMemo(() => checkedItems({ foodLog }, day), [foodLog, day]);
  const foods = useFoodMap();
  const meals = MEAL_TYPES.map((m) => ({ ...m, items: menu.items.filter((i) => i.meal === m.id) })).filter((m) => m.items.length);
  if (!meals.length) return <p className="py-2 text-sm text-muted-foreground">Dit menu is nog leeg. Voeg voedingsmiddelen toe onder Menu's.</p>;
  return (
    <div className="divide-y divide-border">
      {meals.map((m) => {
        const all = m.items.every((i) => done.has(i.id));
        return (
          <div key={m.id} className="py-2 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between pb-0.5">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {m.emoji} {m.label}
              </p>
              {!all && (
                <button type="button" onClick={() => checkAll(day, m.items)} className="rounded-lg px-2 py-1 text-xs font-semibold text-primary active:bg-primary/10">
                  Alles gegeten
                </button>
              )}
            </div>
            <ul>
              {m.items.map((i) => {
                const on = done.has(i.id);
                return (
                  <li key={i.id}>
                    <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(day, i)} className="flex w-full items-center gap-3 rounded-xl py-2 text-left active:bg-accent/50">
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40")}>
                        {on && <Check className="size-3.5" strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-sm font-medium", on && "text-muted-foreground line-through")}>{i.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {amountText(i.grams, foods.get(i.foodId))} · E {i.protein} · K {i.carbs} · V {i.fat}
                        </span>
                      </span>
                      <span className="text-sm font-bold tabular-nums">{i.kcal}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** Kaart met het menu van een dag: voortgang en afvinklijst. */
export function PlanDayCard({ day, onOpenPlan }: { day: string; onOpenPlan?: () => void }) {
  const state = useStore();
  const menu = menuForDay(state, day);
  if (!menu) {
    return (
      <Card className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="font-bold">Geen menu gepland</p>
          <p className="text-xs text-muted-foreground">Voor deze dag staat niets in je voedingsschema. Je dagdoelen zijn die uit je profiel.</p>
        </div>
        {onOpenPlan && <Button size="sm" onClick={onOpenPlan}>Schema</Button>}
      </Card>
    );
  }
  const p = dayPlanProgress(state, day)!;
  const done = checkedItems(state, day);
  const planned = menuTotals(menu.items);
  const eaten = menuTotals(menu.items.filter((i) => done.has(i.id)));
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span className="mt-1.5 size-3 shrink-0 rounded-full" style={{ background: menuColor(state, menu.id) }} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{menu.name}</p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {Math.round(eaten.kcal).toLocaleString("nl-BE")} / {fmtKcal(planned.kcal)} · E {Math.round(eaten.protein)}/{Math.round(planned.protein)} g
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold tabular-nums text-primary">
          {p.done}/{p.total}
        </span>
        {onOpenPlan && (
          <button type="button" onClick={onOpenPlan} className="-mr-1 -mt-1 shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-primary active:bg-primary/10">
            Schema
          </button>
        )}
      </div>
      <div className="my-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${p.pct}%` }} />
      </div>
      <PlanChecklist day={day} menu={menu} />
    </Card>
  );
}

/* ---------------- Schema-paneel ---------------- */

export function MealPlanDrawer({ open, onClose, startDay }: { open: boolean; onClose: () => void; startDay: string }) {
  const menus = useStore((s) => s.menus);
  const [view, setView] = React.useState<View>("maand");
  const [day, setDay] = React.useState(startDay);
  const [editing, setEditing] = React.useState<DayMenu | null>(null);
  React.useEffect(() => {
    if (open) {
      setDay(startDay);
      setEditing(null);
      if (useStore.getState().menus.length === 0) setView("menus");
    }
  }, [open, startDay]);

  const openDay = (d: string) => {
    setDay(d);
    setView("dag");
  };
  const newMenu = () => setEditing({ id: uid(), name: "", items: [] });

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title={editing ? editing.name || "Nieuw menu" : "Voedingsschema"}
      description={editing ? "Wat je op zo'n dag eet. De totalen worden je dagdoelen." : "Menu's per dag, week, maand en jaar. Vink af wat je gegeten hebt."}
      full
    >
      {editing ? (
        <MenuEditor menu={editing} onDone={() => setEditing(null)} />
      ) : (
        <div className="space-y-4">
          <AnimatedTabs<View>
            variant="segment"
            activeTab={view}
            onChange={setView}
            tabs={[
              { id: "dag", label: "Dag" },
              { id: "week", label: "Week" },
              { id: "maand", label: "Maand" },
              { id: "jaar", label: "Jaar" },
              { id: "menus", label: "Menu's" },
            ]}
            className="text-xs [&_button]:px-1.5"
          />
          {view === "menus" ? (
            <MenusView onEdit={setEditing} onNew={newMenu} />
          ) : menus.length === 0 ? (
            <EmptyState
              icon="📋"
              title="Maak eerst een dagmenu"
              desc="Een dagmenu is wat je op een dag eet, bv. een trainingsdag en een rustdag. Daarna plan je het per weekdag in."
              action={<Button onClick={newMenu}><Plus className="size-4" /> Nieuw menu</Button>}
            />
          ) : view === "dag" ? (
            <DayView day={day} setDay={setDay} />
          ) : view === "week" ? (
            <WeekView day={day} setDay={setDay} openDay={openDay} />
          ) : view === "maand" ? (
            <MonthView day={day} setDay={setDay} openDay={openDay} />
          ) : (
            <YearView day={day} openMonth={(m) => { setDay(`${m}-01`); setView("maand"); }} />
          )}
        </div>
      )}
    </Drawer>
  );
}

function PeriodNav({ label, onPrev, onNext, onReset, resetLabel }: { label: string; onPrev: () => void; onNext: () => void; onReset?: () => void; resetLabel?: string }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" size="icon-sm" onClick={onPrev} aria-label="Vorige">
        <ChevronLeft className="size-4" />
      </Button>
      <p className="min-w-0 flex-1 truncate text-center font-bold first-letter:uppercase">{label}</p>
      {onReset && (
        <button type="button" onClick={onReset} className="rounded-lg px-2 py-1 text-xs font-semibold text-primary active:bg-primary/10">
          {resetLabel}
        </button>
      )}
      <Button variant="secondary" size="icon-sm" onClick={onNext} aria-label="Volgende">
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

function Chip({ active, color, onClick, children }: { active: boolean; color?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold", active ? "border-primary bg-primary/10 text-primary" : "bg-card")}>
      {color && <span className="size-2.5 rounded-full" style={{ background: color }} aria-hidden />}
      {children}
    </button>
  );
}

function DayView({ day, setDay }: { day: string; setDay: (d: string) => void }) {
  const state = useStore();
  const plan = state.mealPlans[monthKey(day)];
  const override = !!plan && day in plan.days;
  const current = menuIdForDay(state, day);
  const weekdayMenu = state.menus.find((m) => m.id === plan?.weekdays[weekdayOf(day)]);
  const today = todayKey();
  return (
    <div className="space-y-4">
      <PeriodNav label={fmtDay(day)} onPrev={() => setDay(shiftKey(day, -1))} onNext={() => setDay(shiftKey(day, 1))} onReset={day !== today ? () => setDay(today) : undefined} resetLabel="Vandaag" />
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Menu voor deze dag</p>
        <div className="flex flex-wrap gap-2">
          <Chip active={!override} onClick={() => state.setPlanDay(day, undefined)}>
            Weekschema: {weekdayMenu?.name ?? "geen"}
          </Chip>
          {state.menus.map((m) => (
            <Chip key={m.id} active={override && current === m.id} color={menuColor(state, m.id)} onClick={() => state.setPlanDay(day, m.id)}>
              {m.name}
            </Chip>
          ))}
          <Chip active={override && current === null} onClick={() => state.setPlanDay(day, null)}>
            Geen menu
          </Chip>
        </div>
      </div>
      <PlanDayCard day={day} />
    </div>
  );
}

function WeekView({ day, setDay, openDay }: { day: string; setDay: (d: string) => void; openDay: (d: string) => void }) {
  const state = useStore();
  const monday = weekStartKey(day);
  const today = todayKey();
  const days = Array.from({ length: 7 }, (_, i) => shiftKey(monday, i));
  const rows = days.map((d) => ({ d, menu: menuForDay(state, d), p: dayPlanProgress(state, d) }));
  const planned = rows.filter((r) => r.menu && r.menu.items.length);
  const avg = planned.length ? planned.reduce((a, r) => a + menuTotals(r.menu!.items).kcal, 0) / planned.length : 0;
  const ticked = rows.reduce((a, r) => a + (r.p?.done ?? 0), 0);
  const total = rows.reduce((a, r) => a + (r.p?.total ?? 0), 0);
  return (
    <div className="space-y-3">
      <PeriodNav
        label={`${fmtDay(monday, "d MMM")} – ${fmtDay(shiftKey(monday, 6), "d MMM")}`}
        onPrev={() => setDay(shiftKey(monday, -7))}
        onNext={() => setDay(shiftKey(monday, 7))}
        onReset={weekStartKey(today) !== monday ? () => setDay(today) : undefined}
        resetLabel="Deze week"
      />
      <p className="text-xs text-muted-foreground">
        {planned.length} van 7 dagen gepland{planned.length ? ` · gemiddeld ${fmtKcal(avg)}` : ""} · {ticked}/{total} afgevinkt
      </p>
      <Card className="divide-y divide-border overflow-hidden">
        {rows.map(({ d, menu, p }) => {
          const t = menu ? menuTotals(menu.items) : null;
          return (
            <button key={d} type="button" onClick={() => openDay(d)} className={cn("flex w-full items-center gap-3 p-3 text-left active:bg-accent/50", d === today && "bg-primary/5")}>
              <div className="w-10 shrink-0 text-center">
                <p className="text-[10px] font-semibold uppercase text-muted-foreground">{WEEKDAYS_NL[weekdayOf(d)]}</p>
                <p className={cn("text-lg font-extrabold leading-tight tabular-nums", d === today && "text-primary")}>{Number(d.slice(8))}</p>
              </div>
              <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: menuColor(state, menu?.id) }} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className={cn("truncate text-sm font-semibold", !menu && "text-muted-foreground")}>{menu?.name ?? "Geen menu"}</p>
                {t && <p className="text-xs tabular-nums text-muted-foreground">{fmtKcal(t.kcal)} · E {Math.round(t.protein)} · K {Math.round(t.carbs)} · V {Math.round(t.fat)}</p>}
              </div>
              {p && p.total > 0 && (
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-bold tabular-nums", p.done === p.total ? "bg-primary text-primary-foreground" : "bg-muted")}>
                  {p.done}/{p.total}
                </span>
              )}
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </button>
          );
        })}
      </Card>
    </div>
  );
}

function MonthView({ day, setDay, openDay }: { day: string; setDay: (d: string) => void; openDay: (d: string) => void }) {
  const state = useStore();
  const month = monthKey(day);
  const plan = state.mealPlans[month];
  const today = todayKey();
  const days = monthDays(month);
  const lead = (weekdayOf(days[0]) + 6) % 7;
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);
  React.useEffect(() => {
    setConfirmClear(false);
    setCopied(null);
  }, [month]);

  const plannedDays = days.filter((d) => menuForDay(state, d)?.items.length);
  const avg = plannedDays.length ? plannedDays.reduce((a, d) => a + menuTotals(menuForDay(state, d)!.items).kcal, 0) / plannedDays.length : 0;
  const year = month.slice(0, 4);
  const restOfYear = Array.from({ length: 12 - Number(month.slice(5)) }, (_, i) => shiftMonth(month, i + 1));

  const copy = (targets: string[], label: string) => {
    state.copyMonth(month, targets);
    setCopied(label);
  };

  return (
    <div className="space-y-4">
      <PeriodNav
        label={monthLabel(month)}
        onPrev={() => setDay(`${shiftMonth(month, -1)}-01`)}
        onNext={() => setDay(`${shiftMonth(month, 1)}-01`)}
        onReset={monthKey(today) !== month ? () => setDay(today) : undefined}
        resetLabel="Nu"
      />

      <div>
        <p className="mb-1.5 text-sm font-semibold">Weekschema van {MONTHS_NL[Number(month.slice(5)) - 1]}</p>
        <Card className="divide-y divide-border overflow-hidden">
          {WEEK_ORDER.map((wd) => {
            const id = plan?.weekdays[wd] ?? "";
            return (
              <label key={wd} className="flex items-center gap-3 px-3 py-2">
                <span className="w-8 text-sm font-semibold">{WEEKDAYS_NL[wd]}</span>
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: menuColor(state, id || null) }} aria-hidden />
                <select
                  value={id}
                  onChange={(e) => state.setMonthWeekday(month, wd, e.target.value || null)}
                  className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-2 text-sm"
                  aria-label={`Menu op ${WEEKDAYS_NL[wd]}`}
                >
                  <option value="">Geen menu</option>
                  {state.menus.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({fmtKcal(menuTotals(m.items).kcal)})
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </Card>
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <p className="text-sm font-semibold">Kalender</p>
          <p className="text-xs text-muted-foreground">
            {plannedDays.length} dagen gepland{plannedDays.length ? ` · gem. ${fmtKcal(avg)}` : ""}
          </p>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEK_ORDER.map((wd) => (
            <p key={wd} className="pb-1 text-[10px] font-semibold uppercase text-muted-foreground">{WEEKDAYS_NL[wd]}</p>
          ))}
          {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
          {days.map((d) => {
            const id = menuIdForDay(state, d);
            const p = dayPlanProgress(state, d);
            const override = !!plan && d in plan.days;
            const full = !!p && p.total > 0 && p.done === p.total;
            return (
              <button
                key={d}
                type="button"
                onClick={() => openDay(d)}
                aria-label={`${fmtDay(d)}: ${menuForDay(state, d)?.name ?? "geen menu"}`}
                className={cn("relative flex aspect-square flex-col items-center justify-center rounded-xl border bg-card text-sm font-semibold tabular-nums active:bg-accent/50", d === today && "border-primary text-primary")}
              >
                {full ? <Check className="size-4 text-primary" strokeWidth={3} /> : Number(d.slice(8))}
                {override && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-foreground/60" aria-hidden />}
                <span className="absolute inset-x-1.5 bottom-1 h-1 rounded-full" style={{ background: id ? menuColor(state, id) : "transparent" }} aria-hidden />
              </button>
            );
          })}
        </div>
        {state.menus.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {state.menus.map((m) => (
              <span key={m.id} className="flex items-center gap-1">
                <span className="size-2 rounded-full" style={{ background: menuColor(state, m.id) }} aria-hidden /> {m.name}
              </span>
            ))}
            <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-foreground/60" aria-hidden /> afwijkende dag</span>
          </div>
        )}
      </div>

      {plan && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Weekschema kopiëren</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => copy([shiftMonth(month, 1)], monthLabel(shiftMonth(month, 1)))}>
              <Copy className="size-4" /> Volgende maand
            </Button>
            <Button variant="secondary" disabled={restOfYear.length === 0} onClick={() => copy(restOfYear, `de rest van ${year}`)}>
              <Copy className="size-4" /> Rest van {year}
            </Button>
          </div>
          {copied && <p className="text-xs text-primary">Gekopieerd naar {copied}. Afwijkende dagen daar blijven staan.</p>}
          {confirmClear ? (
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirmClear(false)}>Annuleer</Button>
              <Button variant="destructive" className="flex-1" onClick={() => { state.clearMonth(month); setConfirmClear(false); }}>
                Ja, maak leeg
              </Button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)} className="w-full py-2 text-xs font-semibold text-destructive">
              Schema van {monthLabel(month)} leegmaken
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function monthStats(state: AppState, month: string) {
  const today = todayKey();
  let planned = 0;
  let kcal = 0;
  let done = 0;
  let due = 0;
  for (const d of monthDays(month)) {
    const p = dayPlanProgress(state, d);
    if (!p || p.total === 0) continue;
    planned++;
    kcal += menuTotals(p.menu.items).kcal;
    if (d <= today) {
      done += p.done;
      due += p.total;
    }
  }
  return { planned, avg: planned ? kcal / planned : 0, pct: due ? Math.round((done / due) * 100) : null };
}

function YearView({ day, openMonth }: { day: string; openMonth: (m: string) => void }) {
  const state = useStore();
  const [year, setYear] = React.useState(Number(day.slice(0, 4)));
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  // Bron: elke maand met een weekschema, ook uit een ander jaar (bv. december om het volgende jaar te vullen).
  const sources = Object.keys(state.mealPlans).sort();
  const pickSource = () => sources.filter((m) => m <= `${year}-12`).pop() ?? sources[0] ?? "";
  const [src, setSrc] = React.useState<string>(pickSource);
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    setSrc(pickSource());
    setCopied(false);
  }, [year]); // eslint-disable-line react-hooks/exhaustive-deps
  const now = monthKey(todayKey());

  return (
    <div className="space-y-4">
      <PeriodNav label={String(year)} onPrev={() => setYear(year - 1)} onNext={() => setYear(year + 1)} />
      <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
        {months.map((m) => {
          const st = monthStats(state, m);
          const ids = [...new Set(state.mealPlans[m]?.weekdays.filter(Boolean) ?? [])];
          return (
            <button key={m} type="button" onClick={() => openMonth(m)} className={cn("flex flex-col gap-1 rounded-2xl border bg-card p-3 text-left active:bg-accent/50", m === now && "border-primary")}>
              <p className={cn("text-sm font-bold capitalize", m === now && "text-primary")}>{MONTHS_NL[Number(m.slice(5)) - 1]}</p>
              {st.planned ? (
                <>
                  <div className="flex gap-1">
                    {ids.map((id) => (
                      <span key={id} className="h-1.5 flex-1 rounded-full" style={{ background: menuColor(state, id) }} aria-hidden />
                    ))}
                  </div>
                  <p className="text-[11px] tabular-nums text-muted-foreground">{st.planned} dagen · {fmtKcal(st.avg)}</p>
                  {st.pct !== null && <p className="text-[11px] font-semibold tabular-nums text-primary">{st.pct}% afgevinkt</p>}
                </>
              ) : (
                <p className="text-[11px] text-muted-foreground">Nog leeg</p>
              )}
            </button>
          );
        })}
      </div>

      <Card className="space-y-2 p-4">
        <p className="text-sm font-semibold">Heel {year} vullen</p>
        {sources.length === 0 ? (
          <p className="text-xs text-muted-foreground">Stel eerst het weekschema van één maand in (tik op een maand). Daarna kopieer je het hier naar alle maanden.</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">Neemt het weekschema van een maand over in alle maanden van {year}. Afwijkende dagen blijven staan.</p>
            <div className="flex gap-2">
              <select value={src} onChange={(e) => { setSrc(e.target.value); setCopied(false); }} className="h-11 min-w-0 flex-1 rounded-xl border bg-background px-2 text-sm" aria-label="Maand om te kopiëren">
                {sources.map((m) => (
                  <option key={m} value={m}>Weekschema van {monthLabel(m)}</option>
                ))}
              </select>
              <Button onClick={() => { state.copyMonth(src, months); setCopied(true); }} disabled={!src}>
                <Copy className="size-4" /> Kopieer
              </Button>
            </div>
            {copied && <p className="text-xs text-primary">Weekschema staat nu in alle maanden van {year}.</p>}
          </>
        )}
      </Card>
    </div>
  );
}

/* ---------------- Menu's ---------------- */

function MenusView({ onEdit, onNew }: { onEdit: (m: DayMenu) => void; onNew: () => void }) {
  const state = useStore();
  const [confirmDel, setConfirmDel] = React.useState<string | null>(null);
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Een menu is wat je op een dag eet. De totalen worden je dagdoelen op de dagen waarop het gepland staat. Je profieldoel: {fmtKcal(state.goals.kcal)} · E {state.goals.protein} g.
      </p>
      {state.menus.map((m) => {
        const t = menuTotals(m.items);
        return (
          <Card key={m.id} className="p-3.5">
            <div className="flex items-center gap-3">
              <span className="size-3 shrink-0 rounded-full" style={{ background: menuColor(state, m.id) }} aria-hidden />
              <button type="button" onClick={() => onEdit(m)} className="min-w-0 flex-1 text-left">
                <p className="truncate font-semibold">{m.name}</p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {m.items.length} items · {fmtKcal(t.kcal)} · E {Math.round(t.protein)} · K {Math.round(t.carbs)} · V {Math.round(t.fat)}
                </p>
              </button>
              <button type="button" onClick={() => onEdit(m)} aria-label={`${m.name} bewerken`} className="p-2 text-muted-foreground">
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => state.saveMenu({ id: uid(), name: `${m.name} (kopie)`, items: m.items.map((i) => ({ ...i, id: uid() })) })}
                aria-label={`${m.name} kopiëren`}
                className="p-2 text-muted-foreground"
              >
                <Copy className="size-4" />
              </button>
              <button type="button" onClick={() => setConfirmDel(confirmDel === m.id ? null : m.id)} aria-label={`${m.name} verwijderen`} className="p-2 text-muted-foreground">
                <Trash2 className="size-4" />
              </button>
            </div>
            {confirmDel === m.id && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-destructive/10 p-2.5">
                <p className="min-w-0 flex-1 text-xs">Verwijderen? Dagen met dit menu worden leeg. Wat je al afvinkte blijft in je log.</p>
                <Button size="sm" variant="secondary" onClick={() => setConfirmDel(null)}>Nee</Button>
                <Button size="sm" variant="destructive" onClick={() => { state.removeMenu(m.id); setConfirmDel(null); }}>Ja</Button>
              </div>
            )}
          </Card>
        );
      })}
      <Button className="w-full" size="lg" onClick={onNew}>
        <Plus className="size-4" /> Nieuw menu
      </Button>
    </div>
  );
}

const itemFrom = (food: Food, grams: number, meal: MealType): PlanItem => {
  const k = grams / 100;
  return {
    id: uid(), meal, foodId: food.id, name: food.name, grams,
    kcal: round(food.kcal * k), protein: round(food.protein * k, 1), carbs: round(food.carbs * k, 1), fat: round(food.fat * k, 1),
  };
};

const scaleItem = (i: PlanItem, grams: number): PlanItem => {
  const k = grams / i.grams;
  return { ...i, grams, kcal: round(i.kcal * k), protein: round(i.protein * k, 1), carbs: round(i.carbs * k, 1), fat: round(i.fat * k, 1) };
};

function MenuEditor({ menu, onDone }: { menu: DayMenu; onDone: () => void }) {
  const saveMenu = useStore((s) => s.saveMenu);
  const goals = useStore((s) => s.goals);
  const [draft, setDraft] = React.useState<DayMenu>(menu);
  const [pickMeal, setPickMeal] = React.useState<MealType | null>(null);
  const foods = useFoodMap();
  const t = menuTotals(draft.items);
  const diff = Math.round(t.kcal - goals.kcal);

  const add = (food: Food, grams: number) => {
    if (!pickMeal) return;
    setDraft((d) => ({ ...d, items: [...d.items, itemFrom(food, grams, pickMeal)] }));
  };
  const setItem = (id: string, f: (i: PlanItem) => PlanItem | null) =>
    setDraft((d) => ({ ...d, items: d.items.flatMap((i) => (i.id !== id ? [i] : f(i) ?? [])) }));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="menu-naam" className="mb-1.5 block text-sm font-semibold">Naam</label>
        <Input id="menu-naam" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="bv. Trainingsdag" />
      </div>

      <div className="sticky -top-4 z-10 -mx-5 border-b bg-popover/95 px-5 py-2 backdrop-blur">
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            ["kcal", Math.round(t.kcal), goals.kcal],
            ["Eiwit", Math.round(t.protein), goals.protein],
            ["Koolh.", Math.round(t.carbs), goals.carbs],
            ["Vet", Math.round(t.fat), goals.fat],
          ].map(([l, v, g]) => (
            <div key={l} className="rounded-2xl bg-muted p-2">
              <p className="text-base font-bold tabular-nums">{v}</p>
              <p className="text-[10px] text-muted-foreground">{l} · profiel {g}</p>
            </div>
          ))}
        </div>
        {draft.items.length > 0 && (
          <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
            {Math.abs(diff) <= goals.kcal * 0.05 ? "Dicht bij je profieldoel." : diff > 0 ? `${diff} kcal boven je profieldoel.` : `${-diff} kcal onder je profieldoel.`}
          </p>
        )}
      </div>

      {MEAL_TYPES.map((m) => {
        const items = draft.items.filter((i) => i.meal === m.id);
        return (
          <div key={m.id}>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-sm font-semibold">
                {m.emoji} {m.label}
                {items.length > 0 && <span className="ml-1 text-xs font-normal text-muted-foreground">· {fmtKcal(menuTotals(items).kcal)}</span>}
              </p>
              <Button size="sm" variant="secondary" onClick={() => setPickMeal(m.id)}>
                <Plus className="size-4" /> Toevoegen
              </Button>
            </div>
            {items.length > 0 && (
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border bg-card">
                {items.map((i) => (
                  <li key={i.id} className="p-3">
                    <div className="flex items-baseline gap-2">
                      <p className="min-w-0 flex-1 truncate text-sm font-medium">{i.name}</p>
                      <span className="shrink-0 text-sm font-bold tabular-nums">{i.kcal} kcal</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <p className="min-w-0 flex-1 text-xs tabular-nums text-muted-foreground">{pieceText(i.grams, foods.get(i.foodId))}E {i.protein} · K {i.carbs} · V {i.fat}</p>
                      <NumberStepper value={i.grams} onChange={(g) => setItem(i.id, (x) => scaleItem(x, g))} step={5} min={1} max={5000} unit="g" className="w-36 shrink-0" />
                      <button type="button" onClick={() => setItem(i.id, () => null)} aria-label={`${i.name} verwijderen`} className="-mr-1 p-2 text-muted-foreground">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      <div className="flex gap-2 pt-2">
        <Button variant="secondary" size="lg" onClick={onDone}>Annuleer</Button>
        <Button size="lg" className="flex-1" disabled={!draft.name.trim()} onClick={() => { saveMenu({ ...draft, name: draft.name.trim() }); onDone(); }}>
          Menu opslaan
        </Button>
      </div>

      <FoodPicker meal={pickMeal} day={todayKey()} onClose={() => setPickMeal(null)} onPick={add} />
    </div>
  );
}
