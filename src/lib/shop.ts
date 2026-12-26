/**
 * Coins en de winkel met profielitems.
 *
 * Coins verdien je door je schema te volgen: per afgevinkt menu-item, per perfecte dag, per afgewerkte training
 * en per weging. Ze worden afgeleid uit wat je deed (vanaf coinsSince), dus een vinkje uit en weer aan levert
 * niets extra op. Wat je uitgeeft staat in coinsSpent. Het saldo van vóór deze regeling zit in coinsBase.
 */
import type { AppState } from "@/store/useStore";
import type { UnlockKind } from "@/lib/unlocks";

export const COIN_RATES = { planItem: 2, perfectDay: 20, workout: 15, weighIn: 3 } as const;

type CoinState = Pick<AppState, "foodLog" | "perfectDays" | "workouts" | "weights" | "coinsBase" | "coinsSince">;

export function coinsEarned(s: CoinState) {
  const since = s.coinsSince || "0000-00-00";
  const after = (day: string) => day >= since;
  return (
    (s.coinsBase ?? 0) +
    s.foodLog.filter((e) => e.planItemId && after(e.day)).length * COIN_RATES.planItem +
    Object.keys(s.perfectDays).filter(after).length * COIN_RATES.perfectDay +
    s.workouts.filter((w) => w.endedAt && after(w.day)).length * COIN_RATES.workout +
    s.weights.filter((w) => after(w.day)).length * COIN_RATES.weighIn
  );
}

/** Coins die een account onder de oude regeling (XP en levels) verdiend had; enkel voor de overgang. */
export function legacyCoins(xp: number) {
  const xpForLevel = (l: number) => (l <= 1 ? 0 : Math.round((800 * (l - 1) ** 2.1) / 10) * 10);
  let level = 1;
  while (xpForLevel(level + 1) <= Math.max(0, xp)) level++;
  let c = Math.floor(Math.max(0, xp) / 10);
  for (let l = 2; l <= level; l++) c += 50 * l;
  return { coins: c, level };
}

/** Profielitems die vroeger bij een level hoorden: wie dat level had, krijgt ze bij de overgang. */
export const LEGACY_LEVEL_ITEMS: [string, number][] = [
  ["ring-bronze", 2], ["accent-goud", 3], ["titel-doorzetter", 4], ["ring-silver", 6], ["accent-roze", 7], ["titel-krachtpatser", 9],
  ["ring-gold", 10], ["accent-groen", 11], ["confetti-gold", 13], ["titel-beest", 14], ["ring-diamond", 15], ["accent-vuur", 17],
  ["ring-legend", 20], ["titel-legende", 20], ["confetti-rainbow", 25], ["titel-onsterfelijk", 30],
];

/* ---------------- Winkel ---------------- */

export interface ShopItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  icon: string;
  /** ring, accentkleur, titel of confetti */
  cosmetic: { kind: UnlockKind; value: string };
}

export const SHOP: ShopItem[] = [
  { id: "ring-bronze", name: "Bronzen ring", desc: "Bronzen ring rond je avatar.", price: 80, icon: "🥉", cosmetic: { kind: "frame", value: "bronze" } },
  { id: "ring-silver", name: "Zilveren ring", desc: "Zilveren ring rond je avatar.", price: 150, icon: "🥈", cosmetic: { kind: "frame", value: "silver" } },
  { id: "ring-gold", name: "Gouden ring", desc: "Gouden ring met gloed rond je avatar.", price: 300, icon: "🥇", cosmetic: { kind: "frame", value: "gold" } },
  { id: "ring-diamond", name: "Diamanten ring", desc: "IJsblauwe ring met gloed.", price: 450, icon: "💎", cosmetic: { kind: "frame", value: "diamond" } },
  { id: "ring-legend", name: "Regenboogring", desc: "Regenboogring die draait.", price: 800, icon: "🌈", cosmetic: { kind: "frame", value: "legend" } },
  { id: "accent-goud", name: "Accent: Goud", desc: "Knoppen, ringen en grafieken in goud.", price: 150, icon: "🎨", cosmetic: { kind: "accent", value: "goud" } },
  { id: "accent-roze", name: "Accent: Roze", desc: "Zacht roze accent in de hele app.", price: 150, icon: "🌸", cosmetic: { kind: "accent", value: "roze" } },
  { id: "accent-groen", name: "Accent: Groen", desc: "Fris groen accent.", price: 150, icon: "🌿", cosmetic: { kind: "accent", value: "groen" } },
  { id: "accent-vuur", name: "Accent: Vuur", desc: "Oranjerood accent.", price: 150, icon: "🔥", cosmetic: { kind: "accent", value: "vuur" } },
  { id: "ring-neon", name: "Neonring", desc: "Roze-blauwe gloed rond je avatar.", price: 250, icon: "💫", cosmetic: { kind: "frame", value: "neon" } },
  { id: "ring-vuur", name: "Vuurring", desc: "Oranje gloed rond je avatar.", price: 300, icon: "🔥", cosmetic: { kind: "frame", value: "vuur" } },
  { id: "ring-smaragd", name: "Smaragdring", desc: "Groene gloed rond je avatar.", price: 300, icon: "💚", cosmetic: { kind: "frame", value: "smaragd" } },
  { id: "ring-galaxy", name: "Galaxyring", desc: "Paars-blauwe kleurenring met gloed.", price: 600, icon: "🌌", cosmetic: { kind: "frame", value: "galaxy" } },
  { id: "kleur-oceaan", name: "Accent: Oceaan", desc: "Knoppen en grafieken in oceaanblauw.", price: 150, icon: "🌊", cosmetic: { kind: "accent", value: "oceaan" } },
  { id: "kleur-citroen", name: "Accent: Citroen", desc: "Fris geel accent.", price: 150, icon: "🍋", cosmetic: { kind: "accent", value: "citroen" } },
  { id: "kleur-magenta", name: "Accent: Magenta", desc: "Fel roze-paars accent.", price: 150, icon: "💜", cosmetic: { kind: "accent", value: "magenta" } },
  { id: "titel-doorzetter", name: "Titel: Doorzetter", desc: "Titel onder je naam op het inlogscherm.", price: 100, icon: "🏷️", cosmetic: { kind: "title", value: "Doorzetter" } },
  { id: "titel-krachtpatser", name: "Titel: Krachtpatser", desc: "Titel onder je naam.", price: 150, icon: "🏷️", cosmetic: { kind: "title", value: "Krachtpatser" } },
  { id: "titel-beest", name: "Titel: Beest", desc: "Titel onder je naam.", price: 200, icon: "🏷️", cosmetic: { kind: "title", value: "Beest" } },
  { id: "titel-legende", name: "Titel: Legende", desc: "Titel onder je naam.", price: 400, icon: "👑", cosmetic: { kind: "title", value: "Legende" } },
  { id: "titel-onsterfelijk", name: "Titel: Onsterfelijk", desc: "Titel onder je naam.", price: 600, icon: "⚜️", cosmetic: { kind: "title", value: "Onsterfelijk" } },
  { id: "titel-gymrat", name: "Titel: Gymrat", desc: "Titel onder je naam.", price: 100, icon: "🏷️", cosmetic: { kind: "title", value: "Gymrat" } },
  { id: "titel-eiwitprof", name: "Titel: Eiwitprof", desc: "Titel onder je naam.", price: 100, icon: "🏷️", cosmetic: { kind: "title", value: "Eiwitprof" } },
  { id: "titel-ijzervreter", name: "Titel: IJzervreter", desc: "Titel onder je naam.", price: 150, icon: "🏷️", cosmetic: { kind: "title", value: "IJzervreter" } },
  { id: "confetti-gold", name: "Gouden confetti", desc: "Gouden confetti bij elke viering.", price: 150, icon: "🎉", cosmetic: { kind: "confetti", value: "gold" } },
  { id: "confetti-rainbow", name: "Regenboogconfetti", desc: "Alle kleuren bij elke viering.", price: 250, icon: "🎊", cosmetic: { kind: "confetti", value: "rainbow" } },
  { id: "confetti-hartjes", name: "Roze confetti", desc: "Roze en rode confetti bij elke viering.", price: 120, icon: "💖", cosmetic: { kind: "confetti", value: "hartjes" } },
  { id: "confetti-neon", name: "Neonconfetti", desc: "Felle neonkleuren bij elke viering.", price: 160, icon: "✨", cosmetic: { kind: "confetti", value: "neon" } },
];

export const shopItem = (id: string) => SHOP.find((i) => i.id === id);

/** Prijzen van de diertje-spullen die je één keer kocht: bij het weghalen van het diertje krijg je die coins terug. */
export const PET_REFUNDS: Record<string, number> = {
  "acc-pet": 60, "acc-zweetband": 45, "acc-koptelefoon": 120, "acc-kroon": 300, "acc-zonnebril": 80, "acc-bril": 50,
  "acc-sjaal": 40, "acc-ketting": 220, "acc-strik": 55, "acc-halter": 100, "acc-shakebeker": 70,
  "kleur-munt": 90, "kleur-perzik": 90, "kleur-hemel": 90, "kleur-goud": 300, "kleur-nacht": 200,
  "achtergrond-gym": 150, "achtergrond-strand": 150, "achtergrond-bos": 150, "achtergrond-ruimte": 250,
  "titel-dierenvriend": 120,
};

export const CONFETTI_COLORS: Record<string, string[]> = {
  gold: ["#E8C462", "#F5E3A1", "#C9A227", "#FFFFFF"],
  rainbow: ["#E8C462", "#F28AB2", "#8FD3FF", "#7FD6A4", "#FF7A59", "#C9C2E3"],
  hartjes: ["#F28AB2", "#FF5C8A", "#FFC2D6", "#E0315F"],
  neon: ["#39FF14", "#FF2BD6", "#00E5FF", "#FFF200"],
};
