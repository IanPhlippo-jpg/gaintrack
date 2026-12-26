/**
 * Profielitems (ring rond je avatar, accentkleur, titel, confetti). Je koopt ze met coins in de winkel
 * en kiest ze in je diertje-scherm onder Profiel.
 */
import { SHOP } from "@/lib/shop";

export type UnlockKind = "frame" | "accent" | "title" | "confetti";

export const ACCENTS: Record<string, { label: string; primary: string; foreground: string }> = {
  goud: { label: "Goud", primary: "#E8C462", foreground: "#1A1405" },
  roze: { label: "Roze", primary: "#F28AB2", foreground: "#2A0E1A" },
  groen: { label: "Groen", primary: "#7FD6A4", foreground: "#06201A" },
  vuur: { label: "Vuur", primary: "#FF7A59", foreground: "#2A0E05" },
  // te koop in de winkel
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

/** Mag deze keuze gebruikt worden: gekocht in de winkel? */
export const cosmeticAllowed = (kind: UnlockKind, value: string | undefined, owned: string[] = []) =>
  !value || SHOP.some((i) => i.cosmetic?.kind === kind && i.cosmetic.value === value && owned.includes(i.id));
