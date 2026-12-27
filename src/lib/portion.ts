/**
 * Eén stuk van een voedingsmiddel, afgeleid uit het portielabel: "1 cracker" (8 g) wordt 8 g per cracker,
 * "6 stuks" (25 g) wordt ruim 4 g per stuk, "1 portie (20 g)" wordt 20 g per portie.
 * Zo kun je "2 crackers" kiezen in plaats van zelf de grammen uit te rekenen.
 */
import type { Food } from "@/store/types";

export interface Piece {
  /** enkelvoud, bv. "cracker" */
  unit: string;
  /** gram (of ml) per stuk */
  grams: number;
}

const SINGULAR: Record<string, string> = { stuks: "stuk", eieren: "ei", sneetjes: "sneetje", plakjes: "plakje", blokjes: "blokje", koekjes: "koekje", crackers: "cracker", porties: "portie" };
const PLURAL: Record<string, string> = {
  stuk: "stuks", ei: "eieren", el: "el", tl: "tl", glas: "glazen", portie: "porties", snee: "sneeën", handvol: "handvol", kom: "kommen",
  plak: "plakken", schep: "scheppen", reep: "repen", kop: "koppen", fles: "flessen", blik: "blikken", bol: "bollen", tomaat: "tomaten",
  pizza: "pizza's", bord: "borden", punt: "punten", worst: "worsten", koek: "koeken", pannenkoek: "pannenkoeken", beschuit: "beschuiten",
  filet: "filets", bout: "bouten", kotelet: "koteletten", bal: "ballen", haring: "haringen", omelet: "omeletten", pistolet: "pistolets",
};

/** Meervoud van de eenheid (laatste woord), voor "2 crackers", "3 sneetjes", "2 glazen". */
export function pluralUnit(unit: string) {
  const words = unit.split(" ");
  const last = words.pop()!;
  const p = PLURAL[last] ?? (/(je|e|el|er|en|ie)$/.test(last) ? `${last}s` : /[aiou]$/.test(last) ? `${last}'s` : `${last}en`);
  return [...words, p].join(" ");
}

export const pieceLabel = (count: number, unit: string) => `${count.toLocaleString("nl-BE", { maximumFractionDigits: 2 })} ${count === 1 ? unit : pluralUnit(unit)}`;

export function pieceOf(food: Pick<Food, "portion" | "portionLabel"> | undefined | null): Piece | null {
  const label = food?.portionLabel?.trim();
  if (!food || !label || !(food.portion > 0)) return null;
  const m = /^(\d+(?:[.,]\d+)?)(?:\/(\d+))?(?:\s*-\s*\d+)?\s+(.+?)\s*(?:\(.*\))?$/.exec(label);
  if (!m) return null;
  const n = parseFloat(m[1].replace(",", ".")) / (m[2] ? parseInt(m[2], 10) : 1);
  let unit = m[3].trim().toLowerCase();
  if (!n || /^(g|gr|gram|ml|cl|l|kg)$/.test(unit)) return null;
  const words = unit.split(" ");
  const last = words.pop()!;
  unit = [...words, n > 1 ? SINGULAR[last] ?? last.replace(/jes$/, "je") : last].join(" ");
  const grams = food.portion / n;
  return grams >= 0.5 ? { unit, grams } : null;
}

/** Aantal stuks als dat netjes uitkomt (veelvoud van een half stuk), anders null. */
export function piecesFor(piece: Piece, grams: number) {
  const c = grams / piece.grams;
  const half = Math.round(c * 2) / 2;
  return half > 0 && Math.abs(c - half) <= 0.02 * Math.max(1, half) ? half : null;
}

/** "2 crackers · 16 g" als het netjes in stuks uitkomt, anders enkel de grammen. */
export function amountText(grams: number, food: Pick<Food, "portion" | "portionLabel"> | undefined | null) {
  const piece = pieceOf(food);
  const c = piece ? piecesFor(piece, grams) : null;
  return piece && c !== null ? `${pieceLabel(c, piece.unit)} · ${grams} g` : `${grams} g`;
}
