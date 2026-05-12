export type LensId =
  | "skeptic"
  | "builder"
  | "historian"
  | "contrarian"
  | "first-principles";

export type Lens = {
  id: LensId;
  label: string;
  prompt: string;
  accent: string;
};

export const LENSES: Lens[] = [
  {
    id: "skeptic",
    label: "Skeptic",
    accent: "#dc2626",
    prompt:
      "What's wrong with how this question is framed? Which assumptions need challenging before any answer is worth pursuing?",
  },
  {
    id: "builder",
    label: "Builder",
    accent: "#0ea5e9",
    prompt:
      "What's the most concrete first action that would move us toward an answer? Treat this as something to test, not theorize about.",
  },
  {
    id: "historian",
    label: "Historian",
    accent: "#ca8a04",
    prompt:
      "What past examples, precedents, or analogs illuminate this question? Cite specific cases where similar dynamics played out.",
  },
  {
    id: "contrarian",
    label: "Contrarian",
    accent: "#9333ea",
    prompt:
      "What's the unpopular or unfashionable take here that might still be right? Argue the position most thoughtful people would dismiss.",
  },
  {
    id: "first-principles",
    label: "First principles",
    accent: "#16a34a",
    prompt:
      "Strip this question to fundamentals. What's actually being asked, beneath the framing? What primitive concepts is it built from?",
  },
];

export const LENS_BY_ID: Record<LensId, Lens> = Object.fromEntries(
  LENSES.map((l) => [l.id, l])
) as Record<LensId, Lens>;
