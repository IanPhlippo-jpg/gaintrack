/** Badges en motiverende boodschappen. */

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-meal", name: "Eerste hap", desc: "Log je eerste maaltijd", icon: "🍽️" },
  { id: "first-workout", name: "Eerste training", desc: "Rond een training af", icon: "🏋️" },
  { id: "first-weight", name: "Op de weegschaal", desc: "Geef je gewicht in", icon: "⚖️" },
  { id: "perfect-day", name: "Perfecte dag", desc: "Haal al je dagdoelen", icon: "⭐" },
  { id: "streak-3", name: "Op dreef", desc: "3 perfecte dagen op rij", icon: "🔥" },
  { id: "streak-7", name: "Week van staal", desc: "7 perfecte dagen op rij", icon: "💎" },
  { id: "streak-30", name: "Onstuitbaar", desc: "30 perfecte dagen op rij", icon: "👑" },
  { id: "workouts-10", name: "Tiental", desc: "10 trainingen afgewerkt", icon: "🔟" },
  { id: "workouts-50", name: "Halve eeuw", desc: "50 trainingen afgewerkt", icon: "🏆" },
  { id: "first-pr", name: "Nieuw record", desc: "Zet je eerste PR", icon: "📈" },
  { id: "pr-10", name: "Recordjager", desc: "10 persoonlijke records", icon: "🚀" },
  { id: "volume-10t", name: "10 ton", desc: "10.000 kg volume in één training", icon: "🐘" },
  { id: "protein-7", name: "Eiwitkoning", desc: "7 dagen op rij eiwitdoel gehaald", icon: "🥩" },
  { id: "weigh-14", name: "Trouwe weger", desc: "14 dagen op rij gewogen", icon: "📅" },
  { id: "plan-week", name: "Volgens plan", desc: "7 dagen op rij je hele voedingsschema afgevinkt", icon: "📋" },
  { id: "meals-100", name: "Honderd maaltijden", desc: "100 maaltijden gelogd", icon: "📒" },
];

/** Motiverende boodschappen op basis van voortgang */
export function motivation(pct: number, streak: number): string {
  if (pct >= 100) return streak > 1 ? `Dag ${streak} op rij perfect. Onstuitbaar!` : "Alle doelen gehaald. Zo bouw je momentum.";
  if (pct >= 75) return "Bijna daar. Eén doel nog en de dag is perfect.";
  if (pct >= 50) return "Halverwege. Niet lossen nu.";
  if (pct > 0) return "Goed begonnen. Blijf vinken.";
  return streak > 0 ? `Je streak van ${streak} staat op het spel. Begin met één doel.` : "Nieuwe dag, nieuwe kans. Begin met één doel.";
}
