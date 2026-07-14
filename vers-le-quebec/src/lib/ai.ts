import Anthropic from "@anthropic-ai/sdk";

/**
 * Couche de service IA — héritée du repo Bilingue, adaptée à Vers le Québec.
 * Avec ANTHROPIC_API_KEY : vraie API Claude (SDK officiel).
 * Sans clé : réponses simulées déterministes — l'app roule de bout en bout
 * sans aucune configuration (patron « mock d'abord »).
 */

const apiKey = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
export const aiEnabled = Boolean(apiKey);
const client = apiKey ? new Anthropic({ apiKey }) : null;

export type Dialect = "QC" | "FR" | "BOTH";
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatReply = { content: string; translation: string; mocked: boolean };

function dialectName(d: Dialect) {
  return d === "QC" ? "Québécois (Montréal)" : d === "FR" ? "European/Metropolitan (Paris)" : "French (compare Québécois and European usage when they differ)";
}

export { SCENARIOS } from "@/data/scenarios";

/* ------------------------------ Conversation ------------------------------ */

export async function chatReply(opts: { dialect: Dialect; level: string; scenario: string; history: ChatTurn[] }): Promise<ChatReply> {
  const { dialect, level, scenario, history } = opts;
  if (!client) return mockChatReply(dialect);

  const system = [
    `You are Léa, a friendly French conversation partner inside a language-learning app for newcomers to Québec.`,
    `Speak in ${dialectName(dialect)} French, using vocabulary and expressions authentic to that variety.`,
    `The learner's CEFR level is ${level}. Keep sentences appropriate to that level — short and clear for A1/A2, richer for B1+.`,
    `Stay in the scenario: "${scenario}".`,
    `Reply with ONE short French message (1-2 sentences). Gently correct mistakes by modelling the right phrasing.`,
    `Then provide a faithful English translation.`,
    `Respond ONLY as minified JSON: {"content":"<french>","translation":"<english>"}. No markdown, no preamble.`,
  ].join(" ");

  try {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      system,
      messages: history.map((h) => ({ role: h.role, content: h.content })),
    });
    const text = res.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("").trim();
    const parsed = safeParse(text);
    return {
      content: typeof parsed.content === "string" ? (parsed.content as string) : text,
      translation: typeof parsed.translation === "string" ? (parsed.translation as string) : "",
      mocked: false,
    };
  } catch (err) {
    console.error("[ai] chat error, falling back to mock:", err);
    return mockChatReply(dialect);
  }
}

function mockChatReply(dialect: Dialect): ChatReply {
  const qc = [
    { content: "Allô! De quoi t'as envie de jaser aujourd'hui?", translation: "Hi! What do you feel like chatting about today?" },
    { content: "Bonne phrase! Petite touche d'ici : on dirait « c'est correct » plutôt que « c'est bon ».", translation: "Good sentence! Local touch: we'd say 'c'est correct' rather than 'c'est bon'." },
    { content: "Ben bravo, ça s'améliore! Conte-moi ta journée au passé composé.", translation: "Well done, you're improving! Tell me about your day in the passé composé." },
  ];
  const fr = [
    { content: "Bonjour ! De quoi avez-vous envie de parler aujourd'hui ?", translation: "Hello! What would you like to talk about today?" },
    { content: "Très bien ! Petite nuance : on dit plutôt « je viens de finir ».", translation: "Very good! Small nuance: we'd rather say 'je viens de finir'." },
    { content: "Bravo, ça progresse ! Racontez-moi votre journée au passé composé.", translation: "Bravo, you're progressing! Tell me about your day in the passé composé." },
  ];
  const pool = dialect === "FR" ? fr : qc;
  return { ...pool[Math.floor(Math.random() * pool.length)], mocked: true };
}

/* -------------------------- Rétroaction de prononciation ------------------ */

export type PronunciationFeedback = { scorePct: number; notes: { kind: "good" | "warn" | "tip"; text: string }[]; mocked: boolean };

export async function analyzePronunciation(opts: { phrase: string; targetIpa?: string | null; dialect: Dialect; transcript?: string }): Promise<PronunciationFeedback | null> {
  const { phrase, targetIpa, dialect, transcript } = opts;
  if (!client || !transcript) return null; // l'appelant retombe sur l'analyse simulée locale

  const system = [
    `You are a ${dialectName(dialect)} French pronunciation coach.`,
    `The learner attempted to say: "${phrase}"${targetIpa ? ` (target IPA ${targetIpa})` : ""}.`,
    `A rough speech-recognition transcript of what they said is provided.`,
    `Give a score 0-100 and 2-4 short coaching notes in French, each tagged good|warn|tip. For Québécois, watch affrication (t͡s/d͡z), lax [ɪ], and long [ɑː].`,
    `Respond ONLY as minified JSON: {"scorePct":<int>,"notes":[{"kind":"good|warn|tip","text":"..."}]}.`,
  ].join(" ");

  try {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      system,
      messages: [{ role: "user", content: `Transcript: ${transcript}` }],
    });
    const text = res.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("").trim();
    const parsed = safeParse(text);
    if (typeof parsed.scorePct === "number" && Array.isArray(parsed.notes)) {
      return { scorePct: parsed.scorePct as number, notes: parsed.notes as any, mocked: false };
    }
    return null;
  } catch (err) {
    console.error("[ai] pronunciation error:", err);
    return null;
  }
}

function safeParse(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text.replace(/```json/gi, "").replace(/```/g, "").trim());
  } catch {
    return {};
  }
}
