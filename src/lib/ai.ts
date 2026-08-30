import OpenAI from "openai";

let client: OpenAI | null = null;
function getClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
    client = new OpenAI({ apiKey });
  }
  return client;
}

export type Critique = {
  score: number; // 0-10
  roast: string;
  appropriate: boolean; // false if the image doesn't fit the category or looks unsafe
};

/**
 * One vision call does double duty: it writes the roast/score AND acts as a cheap
 * first-pass content check (does this even look like the right kind of photo?).
 * This is intentionally lightweight — see README for what a "fit"-style
 * (photo-of-a-person) category would need on top of this before it's enabled.
 */
export async function critiqueImage(params: {
  imageUrl: string;
  caption: string;
  categoryName: string;
  aiPersona: string;
}): Promise<Critique> {
  const openai = getClient();

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are ${params.aiPersona}. You're looking at a submission to a site called "${params.categoryName}". Reply with ONLY a JSON object: {"score": number 0-10 (one decimal place), "roast": string (max 220 characters, witty, specific to what you actually see, never cruel about a person's body or identity), "appropriate": boolean (false if the image is not a genuine photo fitting this category, is a person's face/body as the subject, is sexual, violent, or otherwise unsafe, or is spam/unrelated)}.`,
      },
      {
        role: "user",
        content: [
          { type: "text", text: `Caption from the poster: "${params.caption || "(no caption)"}"` },
          { type: "image_url", image_url: { url: params.imageUrl } },
        ],
      },
    ],
    max_tokens: 300,
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("No response from AI critique");

  const parsed = JSON.parse(raw) as Partial<Critique>;
  return {
    score: typeof parsed.score === "number" ? Math.max(0, Math.min(10, parsed.score)) : 5,
    roast: typeof parsed.roast === "string" ? parsed.roast.slice(0, 220) : "No comment.",
    appropriate: parsed.appropriate !== false,
  };
}
