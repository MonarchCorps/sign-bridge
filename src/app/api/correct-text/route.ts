import { NextResponse } from "next/server";

/**
 * Optional AI context correction for speech-recognition output.
 *
 * Runs SERVER-SIDE only so the Gemini API key (GEMINI_API_KEY in .env.local)
 * never reaches the browser bundle or the public repo. If the key is missing
 * or the request fails for any reason, we return the original text unchanged
 * so the speech -> avatar flow always works (graceful degradation).
 */

const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SYSTEM_PROMPT =
  "You clean up raw speech-to-text transcripts. Fix punctuation, capitalization, " +
  "and obvious transcription errors. Do NOT add, remove, or rephrase the speaker's " +
  "meaning. Return ONLY the corrected sentence with no quotes or commentary.";

export async function POST(request: Request) {
  let text = "";
  try {
    const body = await request.json();
    text = typeof body?.text === "string" ? body.text : "";
  } catch {
    return NextResponse.json({ text: "" });
  }

  const trimmed = text.trim();
  const apiKey = process.env.GEMINI_API_KEY;

  // No key or no text -> echo the input back, correction is best-effort.
  if (!apiKey || !trimmed) {
    return NextResponse.json({ text: trimmed, corrected: false });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nTranscript: ${trimmed}` }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 256 },
      }),
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json({ text: trimmed, corrected: false });
    }

    const data = await response.json();
    const corrected: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    const cleaned = corrected?.trim();
    return NextResponse.json({
      text: cleaned && cleaned.length > 0 ? cleaned : trimmed,
      corrected: Boolean(cleaned),
    });
  } catch {
    // Network error, timeout, bad key — fall back to the raw transcript.
    return NextResponse.json({ text: trimmed, corrected: false });
  }
}
