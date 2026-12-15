import { ME } from "./people";

export type Contribution = { id: string; amount: number; date: string; note: string };
export type Goal = {
  id: string;
  title: string;
  description: string;
  total: number;
  initial: number;
  person: string;
  date: string;
  tone: "violet" | "green" | "peach";
  contributions: Contribution[];
};
export type GoalInput = Pick<Goal, "title" | "total" | "date" | "person">;
export const initialGoals: Goal[] = [
  {
    id: "vacaciones",
    title: "Unas vacaciones merecidas",
    description: "Momentos para ti, sin preocupaciones.",
    total: 1500,
    initial: 900,
    person: ME,
    date: "",
    tone: "violet",
    contributions: [],
  },
  {
    id: "tranquilidad",
    title: "Mi fondo de tranquilidad",
    description: "Un colchón para los imprevistos.",
    total: 2000,
    initial: 600,
    person: ME,
    date: "",
    tone: "green",
    contributions: [],
  },
  {
    id: "aprender",
    title: "Aprender algo nuevo",
    description: "Ese curso que llevas tiempo pensando.",
    total: 500,
    initial: 150,
    person: ME,
    date: "",
    tone: "peach",
    contributions: [],
  },
];
const cents = (n: number) => Math.round(n * 100) / 100;
export const positiveMoney = (n: number) => Number.isFinite(n) && n > 0 && cents(n) === n;
export function validGoalDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}
export function makeGoal(input: GoalInput, id: string): Goal | null {
  const title = input.title.trim();
  if (
    !title ||
    title.length > 60 ||
    !positiveMoney(input.total) ||
    (input.date && !validGoalDate(input.date))
  )
    return null;
  return {
    ...input,
    title,
    id,
    initial: 0,
    description: "Cada aporte te acerca a lo que quieres.",
    tone: "violet",
    contributions: [],
  };
}
export function contribute(goal: Goal, contribution: Contribution): Goal {
  if (
    !positiveMoney(contribution.amount) ||
    !validGoalDate(contribution.date) ||
    goal.contributions.some((c) => c.id === contribution.id)
  )
    return goal;
  return {
    ...goal,
    contributions: [...goal.contributions, { ...contribution, note: contribution.note.trim() }],
  };
}
export function goalProgress(goal: Goal) {
  const saved = cents(goal.initial + goal.contributions.reduce((sum, c) => sum + c.amount, 0));
  return {
    saved,
    remaining: Math.max(0, cents(goal.total - saved)),
    percent: Math.min(100, Math.round((saved / goal.total) * 100)),
  };
}
