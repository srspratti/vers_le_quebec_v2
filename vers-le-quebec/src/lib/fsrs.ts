// FSRS-inspired scheduler (compact implementation of the FSRS-4.5 update rules).
// Ratings: 1 = À revoir, 2 = Difficile, 3 = Correct, 4 = Facile.
const W = [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61];
const TARGET_R = 0.9;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type Grade = 1 | 2 | 3 | 4;
export type SrsFields = {
  state: "NEW" | "LEARNING" | "REVIEW" | "RELEARNING";
  due: Date; stability: number; difficulty: number; reps: number; lapses: number; lastReview: Date | null;
};

function retrievability(elapsedDays: number, stability: number) {
  if (stability <= 0) return 0;
  return Math.pow(1 + elapsedDays / (9 * stability), -1);
}
function intervalDays(stability: number) {
  return clamp(Math.round(stability * 9 * (1 / TARGET_R - 1)), 1, 365);
}

export function review(card: SrsFields, grade: Grade, now = new Date()): SrsFields {
  const elapsed = card.lastReview ? Math.max(0, (now.getTime() - card.lastReview.getTime()) / 86400000) : 0;
  let { stability: s, difficulty: d, state, reps, lapses } = card;

  if (state === "NEW") {
    s = W[grade - 1];
    d = clamp(W[4] - (grade - 3) * W[5], 1, 10);
  } else {
    d = clamp(d - W[6] * (grade - 3), 1, 10);
    d = clamp(W[7] * W[4] + (1 - W[7]) * d, 1, 10);
    const r = retrievability(elapsed, s);
    if (grade === 1) {
      s = clamp(W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)), 0.1, s);
      lapses += 1;
    } else {
      const hard = grade === 2 ? W[15] : 1;
      const easy = grade === 4 ? W[16] : 1;
      s = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy);
    }
  }

  reps += 1;
  let due: Date;
  let nextState: SrsFields["state"];
  if (grade === 1) {
    nextState = state === "NEW" ? "LEARNING" : "RELEARNING";
    due = new Date(now.getTime() + 10 * 60000);
  } else if (state === "NEW" || state === "LEARNING" || state === "RELEARNING") {
    nextState = grade === 4 ? "REVIEW" : grade === 3 ? "REVIEW" : "LEARNING";
    const mins = grade === 2 ? 30 : 0;
    due = mins ? new Date(now.getTime() + mins * 60000) : new Date(now.getTime() + intervalDays(s) * 86400000);
  } else {
    nextState = "REVIEW";
    due = new Date(now.getTime() + intervalDays(s) * 86400000);
  }
  return { state: nextState, due, stability: s, difficulty: d, reps, lapses, lastReview: now };
}

export function previewIntervals(card: SrsFields, now = new Date()) {
  const label = (g: Grade) => {
    const r = review({ ...card }, g, now);
    const mins = Math.round((r.due.getTime() - now.getTime()) / 60000);
    if (mins < 60) return `${mins} min`;
    if (mins < 60 * 24) return `${Math.round(mins / 60)} h`;
    return `${Math.round(mins / 1440)} j`;
  };
  return { 1: label(1), 2: label(2), 3: label(3), 4: label(4) };
}
