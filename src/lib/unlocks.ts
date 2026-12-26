/**
 * Jouw stijl: ring rond je avatar, accentkleur, titel en confetti. Alles is vrij te kiezen.
 */

export type UnlockKind = "frame" | "accent" | "title" | "confetti";

export const ACCENTS: Record<string, { label: string; primary: string; foreground: string }> = {
  goud: { label: "Goud", primary: "#E8C462", foreground: "#1A1405" },
  roze: { label: "Roze", primary: "#F28AB2", foreground: "#2A0E1A" },
  groen: { label: "Groen", primary: "#7FD6A4", foreground: "#06201A" },
  vuur: { label: "Vuur", primary: "#FF7A59", foreground: "#2A0E05" },
  oceaan: { label: "Oceaan", primary: "#5CC8E8", foreground: "#04202A" },
  citroen: { label: "Citroen", primary: "#F2E266", foreground: "#211D04" },
  magenta: { label: "Magenta", primary: "#E86AF0", foreground: "#2A062C" },
};

export const FRAMES: Record<string, { label: string }> = {
  bronze: { label: "Brons" },
  silver: { label: "Zilver" },
  gold: { label: "Goud" },
  diamond: { label: "Diamant" },
  legend: { label: "Legende" },
  neon: { label: "Neon" },
  vuur: { label: "Vuur" },
  smaragd: { label: "Smaragd" },
  galaxy: { label: "Galaxy" },
};

export interface StyleItem {
  id: string;
  name: string;
  desc: string;
  icon: string;
  cosmetic: { kind: UnlockKind; value: string };
}

export const STYLE_ITEMS: StyleItem[] = [
  { id: "ring-bronze", name: "Bronzen ring", desc: "Bronzen ring rond je avatar.", icon: "🥉", cosmetic: { kind: "frame", value: "bronze" } },
  { id: "ring-silver", name: "Zilveren ring", desc: "Zilveren ring rond je avatar.", icon: "🥈", cosmetic: { kind: "frame", value: "silver" } },
  { id: "ring-gold", name: "Gouden ring", desc: "Gouden ring met gloed rond je avatar.", icon: "🥇", cosmetic: { kind: "frame", value: "gold" } },
  { id: "ring-diamond", name: "Diamanten ring", desc: "IJsblauwe ring met gloed.", icon: "💎", cosmetic: { kind: "frame", value: "diamond" } },
  { id: "ring-legend", name: "Regenboogring", desc: "Regenboogring die draait.", icon: "🌈", cosmetic: { kind: "frame", value: "legend" } },
  { id: "accent-goud", name: "Accent: Goud", desc: "Knoppen, ringen en grafieken in goud.", icon: "🎨", cosmetic: { kind: "accent", value: "goud" } },
  { id: "accent-roze", name: "Accent: Roze", desc: "Zacht roze accent in de hele app.", icon: "🌸", cosmetic: { kind: "accent", value: "roze" } },
  { id: "accent-groen", name: "Accent: Groen", desc: "Fris groen accent.", icon: "🌿", cosmetic: { kind: "accent", value: "groen" } },
  { id: "accent-vuur", name: "Accent: Vuur", desc: "Oranjerood accent.", icon: "🔥", cosmetic: { kind: "accent", value: "vuur" } },
  { id: "ring-neon", name: "Neonring", desc: "Roze-blauwe gloed rond je avatar.", icon: "💫", cosmetic: { kind: "frame", value: "neon" } },
  { id: "ring-vuur", name: "Vuurring", desc: "Oranje gloed rond je avatar.", icon: "🔥", cosmetic: { kind: "frame", value: "vuur" } },
  { id: "ring-smaragd", name: "Smaragdring", desc: "Groene gloed rond je avatar.", icon: "💚", cosmetic: { kind: "frame", value: "smaragd" } },
  { id: "ring-galaxy", name: "Galaxyring", desc: "Paars-blauwe kleurenring met gloed.", icon: "🌌", cosmetic: { kind: "frame", value: "galaxy" } },
  { id: "kleur-oceaan", name: "Accent: Oceaan", desc: "Knoppen en grafieken in oceaanblauw.", icon: "🌊", cosmetic: { kind: "accent", value: "oceaan" } },
  { id: "kleur-citroen", name: "Accent: Citroen", desc: "Fris geel accent.", icon: "🍋", cosmetic: { kind: "accent", value: "citroen" } },
  { id: "kleur-magenta", name: "Accent: Magenta", desc: "Fel roze-paars accent.", icon: "💜", cosmetic: { kind: "accent", value: "magenta" } },
  { id: "titel-doorzetter", name: "Titel: Doorzetter", desc: "Titel onder je naam op het inlogscherm.", icon: "🏷️", cosmetic: { kind: "title", value: "Doorzetter" } },
  { id: "titel-krachtpatser", name: "Titel: Krachtpatser", desc: "Titel onder je naam.", icon: "🏷️", cosmetic: { kind: "title", value: "Krachtpatser" } },
  { id: "titel-beest", name: "Titel: Beest", desc: "Titel onder je naam.", icon: "🏷️", cosmetic: { kind: "title", value: "Beest" } },
  { id: "titel-legende", name: "Titel: Legende", desc: "Titel onder je naam.", icon: "👑", cosmetic: { kind: "title", value: "Legende" } },
  { id: "titel-onsterfelijk", name: "Titel: Onsterfelijk", desc: "Titel onder je naam.", icon: "⚜️", cosmetic: { kind: "title", value: "Onsterfelijk" } },
  { id: "titel-gymrat", name: "Titel: Gymrat", desc: "Titel onder je naam.", icon: "🏷️", cosmetic: { kind: "title", value: "Gymrat" } },
  { id: "titel-eiwitprof", name: "Titel: Eiwitprof", desc: "Titel onder je naam.", icon: "🏷️", cosmetic: { kind: "title", value: "Eiwitprof" } },
  { id: "titel-ijzervreter", name: "Titel: IJzervreter", desc: "Titel onder je naam.", icon: "🏷️", cosmetic: { kind: "title", value: "IJzervreter" } },
  { id: "confetti-gold", name: "Gouden confetti", desc: "Gouden confetti bij elke viering.", icon: "🎉", cosmetic: { kind: "confetti", value: "gold" } },
  { id: "confetti-rainbow", name: "Regenboogconfetti", desc: "Alle kleuren bij elke viering.", icon: "🎊", cosmetic: { kind: "confetti", value: "rainbow" } },
  { id: "confetti-hartjes", name: "Roze confetti", desc: "Roze en rode confetti bij elke viering.", icon: "💖", cosmetic: { kind: "confetti", value: "hartjes" } },
  { id: "confetti-neon", name: "Neonconfetti", desc: "Felle neonkleuren bij elke viering.", icon: "✨", cosmetic: { kind: "confetti", value: "neon" } },
];

/** Bestaat deze keuze nog? Oude waarden (zoals een verdwenen titel) vallen zo weg. */
export const cosmeticAllowed = (kind: UnlockKind, value: string | undefined) =>
  !value || STYLE_ITEMS.some((i) => i.cosmetic.kind === kind && i.cosmetic.value === value);

export const CONFETTI_COLORS: Record<string, string[]> = {
  gold: ["#E8C462", "#F5E3A1", "#C9A227", "#FFFFFF"],
  rainbow: ["#E8C462", "#F28AB2", "#8FD3FF", "#7FD6A4", "#FF7A59", "#C9C2E3"],
  hartjes: ["#F28AB2", "#FF5C8A", "#FFC2D6", "#E0315F"],
  neon: ["#39FF14", "#FF2BD6", "#00E5FF", "#FFF200"],
};
