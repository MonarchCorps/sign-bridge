/**
 * Client helper that asks the server route to clean up a speech transcript.
 * Always resolves to a usable string: on any failure it returns the original
 * text so the speech -> avatar flow never blocks on correction.
 */
export async function correctTranscript(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const response = await fetch("/api/correct-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ text: trimmed }),
    });

    clearTimeout(timeout);

    if (!response.ok) return trimmed;
    const data = await response.json();
    return typeof data?.text === "string" && data.text.trim() ? data.text.trim() : trimmed;
  } catch {
    return trimmed;
  }
}
