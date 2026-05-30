/**
 * Text-to-speech helpers built on the browser's SpeechSynthesis API.
 * Zero cost, no key, built into every modern browser. Used by the
 * sign -> text direction so a hearing partner can HEAR the translated signs.
 */

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Voices load asynchronously on some browsers; resolve once they're ready. */
export function ensureVoicesLoaded(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!isSpeechSynthesisSupported()) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    const handler = () => {
      window.speechSynthesis.onvoiceschanged = null;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.onvoiceschanged = handler;
    // Safety timeout: some browsers never fire the event.
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1000);
  });
}

function pickBestVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return undefined;
  return (
    voices.find((v) => v.name.includes("Google US English")) ||
    voices.find((v) => v.name === "Samantha") ||
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.startsWith(lang.split("-")[0])) ||
    voices[0]
  );
}

/** Speak a phrase aloud. Cancels any in-progress utterance first. */
export function speak(text: string, lang = "en-US"): void {
  if (!isSpeechSynthesisSupported() || !text?.trim()) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text.trim());
  utterance.lang = lang;
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voice = pickBestVoice(lang);
  if (voice) utterance.voice = voice;

  window.speechSynthesis.speak(utterance);
}

/** Stop any current speech output. */
export function cancelSpeech(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
