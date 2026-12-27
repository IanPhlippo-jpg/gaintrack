import * as React from "react";
import { NumberStepper } from "@/components/ui/number-stepper";
import { pieceLabel, pieceOf, piecesFor, pluralUnit } from "@/lib/portion";
import type { Food } from "@/store/types";
import { useStore } from "@/store/useStore";
import { allFoods } from "@/lib/stats";
import { useOffFoods } from "@/data/foods-off";
import { cn, round } from "@/lib/utils";

/** Alle voedingsmiddelen op id, om bij een gelogd item of menu-item het portielabel terug te vinden. */
export function useFoodMap() {
  const custom = useStore((s) => s.customFoods);
  const off = useOffFoods();
  return React.useMemo(() => new Map(allFoods(useStore.getState()).map((f) => [f.id, f])), [custom, off]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Hoeveelheid kiezen: per stuk (2 crackers, 3 sneetjes) als het voedingsmiddel een portielabel heeft, of in gram.
 * Werkt altijd met grammen naar buiten toe. Geef een key per voedingsmiddel mee zodat de modus opnieuw bepaald wordt.
 */
export function AmountInput({ food, grams, onChange, gramChips }: { food: Pick<Food, "portion" | "portionLabel"> | undefined | null; grams: number; onChange: (g: number) => void; gramChips?: { l: string; v: number }[] }) {
  const piece = pieceOf(food);
  const [mode, setMode] = React.useState<"stuk" | "gram">(() => (piece && piecesFor(piece, grams) !== null ? "stuk" : "gram"));
  const chip = (active: boolean) => cn("rounded-full border px-3 py-1 text-xs font-semibold", active ? "border-primary bg-primary/10 text-primary" : "bg-card");

  if (!piece || mode === "gram") {
    return (
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-semibold">Hoeveelheid</p>
          {piece && <ModeSwitch mode="gram" unit={piece.unit} onMode={(m) => { setMode(m); onChange(round(piece.grams * (piecesFor(piece, grams) ?? Math.max(1, Math.round(grams / piece.grams))), 1)); }} />}
        </div>
        <NumberStepper value={grams} onChange={onChange} step={5} min={1} max={5000} unit="g" size="lg" />
        {gramChips && (
          <div className="mt-2 flex flex-wrap gap-2">
            {gramChips.map((p, i) => (
              <button key={i} type="button" onClick={() => onChange(p.v)} className={chip(grams === p.v)}>
                {p.l}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  const count = round(grams / piece.grams, 2);
  const setCount = (c: number) => onChange(round(c * piece.grams, 1));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">Aantal {pluralUnit(piece.unit)}</p>
        <ModeSwitch mode="stuk" unit={piece.unit} onMode={setMode} />
      </div>
      <NumberStepper value={count} onChange={setCount} step={0.5} min={0.5} max={99} size="lg" />
      <p className="mt-1.5 text-center text-xs text-muted-foreground">
        {pieceLabel(count, piece.unit)} = {round(grams, 1).toLocaleString("nl-BE")} g · 1 {piece.unit} = {round(piece.grams, 1).toLocaleString("nl-BE")} g
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5, 6].map((c) => (
          <button key={c} type="button" onClick={() => setCount(c)} className={chip(count === c)}>
            {pieceLabel(c, piece.unit)}
          </button>
        ))}
      </div>
    </div>
  );
}

function ModeSwitch({ mode, unit, onMode }: { mode: "stuk" | "gram"; unit: string; onMode: (m: "stuk" | "gram") => void }) {
  return (
    <div className="flex rounded-full bg-muted p-0.5 text-xs font-semibold" role="radiogroup" aria-label="Hoeveelheid invullen">
      {([["stuk", `Per ${unit}`], ["gram", "Gram"]] as const).map(([m, l]) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => mode !== m && onMode(m)} className={cn("max-w-40 truncate rounded-full px-3 py-1", mode === m ? "bg-background text-foreground shadow-sm" : "text-muted-foreground")}>
          {l}
        </button>
      ))}
    </div>
  );
}
