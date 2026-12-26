export type MealType = "ontbijt" | "lunch" | "diner" | "snack";
export const MEAL_TYPES: { id: MealType; label: string; emoji: string }[] = [
  { id: "ontbijt", label: "Ontbijt", emoji: "🍳" },
  { id: "lunch", label: "Lunch", emoji: "🥗" },
  { id: "diner", label: "Diner", emoji: "🍽️" },
  { id: "snack", label: "Snacks", emoji: "🍎" },
];

/** Voedingsmiddel, waarden per 100 g (of per 100 ml) */
export interface Food {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** standaard portie in gram */
  portion: number;
  portionLabel?: string;
  custom?: boolean;
  /** EAN/UPC-code, als het product gescand werd */
  barcode?: string;
  /** Zoeksynoniemen (bv. "kippenwit" voor kipfilet-beleg), niet getoond */
  aliases?: string[];
  /** Samengesteld gerecht: ingrediënten met grammen; de waarden per 100 g zijn daaruit berekend */
  recipe?: Recipe;
}

export interface RecipeIngredient {
  foodId: string;
  name: string;
  grams: number;
}

export interface Recipe {
  ingredients: RecipeIngredient[];
  portions: number;
  totalGrams: number;
}

export interface FoodEntry {
  id: string;
  day: string;
  meal: MealType;
  foodId: string;
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  at: number;
  /** afgevinkt uit het voedingsschema (id van het menu-item) */
  planItemId?: string;
}

/* ---------------- Voedingsschema ---------------- */

/** Eén vast onderdeel van een dagmenu, met de waarden voor die hoeveelheid */
export interface PlanItem {
  id: string;
  meal: MealType;
  foodId: string;
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** Een dagmenu (bv. "Trainingsdag", "Rustdag"): wat je die dag eet */
export interface DayMenu {
  id: string;
  name: string;
  items: PlanItem[];
}

/** Schema van één maand: een menu per weekdag, plus afwijkende dagen */
export interface MonthPlan {
  /** menu-id per weekdag, index 0 = zondag ... 6 = zaterdag; null = geen menu */
  weekdays: (string | null)[];
  /** afwijking per datum (YYYY-MM-DD); null = die dag geen menu */
  days: Record<string, string | null>;
}

export interface Exercise {
  id: string;
  name: string;
  /** spiergroep (sleutel uit MUSCLES) */
  muscle: string;
  equipment: string;
  /** id in free-exercise-db voor de foto's */
  dbId?: string;
  custom?: boolean;
  /** eigen foto (data-url) als er geen dbId is */
  photo?: string;
}

export interface RoutineExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  restSec: number;
}

export interface Routine {
  id: string;
  name: string;
  emoji: string;
  exercises: RoutineExercise[];
  /** weekdagen 0 = zondag ... 6 = zaterdag */
  days: number[];
}

export interface SetLog {
  id: string;
  weight: number;
  reps: number;
  done: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  sets: SetLog[];
}

export interface Workout {
  id: string;
  day: string;
  routineId?: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  exercises: WorkoutExercise[];
  prs?: string[];
}

export interface WeightEntry {
  day: string;
  kg: number;
  at: number;
}

export interface Goals {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  targetWeight: number;
  weeklyWorkouts: number;
}

export type Activity = "zittend" | "licht" | "matig" | "actief" | "zeer";

export interface Profile {
  name: string;
  gender: "man" | "vrouw" | "anders";
  age: number;
  heightCm: number;
  startWeight: number;
  goalType: "cut" | "bulk" | "maintain";
  activity: Activity;
  experience: "beginner" | "gevorderd" | "ervaren";
  daysPerWeek: number;
  programId?: string;
}

/** Gekozen stijl: ring, accentkleur, titel en confetti (zie lib/unlocks.ts) */
export interface Cosmetics {
  frame?: string;
  accent?: string;
  title?: string;
  confetti?: string;
}

export interface Settings {
  /** rusttimer automatisch starten na een afgevinkte set */
  restEnabled: boolean;
  /** standaardrust in seconden */
  restSec: number;
  /** true = altijd de standaardrust gebruiken, false = de rust per oefening uit het schema */
  restForAll: boolean;
  /** trillen bij set, timer en feestmomenten */
  haptics: boolean;
  /** melding na de rusttijd als de app op de achtergrond staat (web push) */
  pushEnabled?: boolean;
}
