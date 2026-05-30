/**
 * Text -> signed-pose, via our own /api/sign-pose proxy.
 *
 * We do NOT hit the sign.mt cloud function from the browser: it blocks
 * cross-origin requests with 403. Instead we call our same-origin proxy
 * (see src/app/api/sign-pose/route.ts), which fetches sign.mt server-side
 * and streams back the .pose binary that <pose-viewer> renders.
 */

export type SignedLanguageCode = "ase" | "bsl" | "fsl";
export type SpokenLanguageCode = "en";

export function buildSignedPoseUrl(
  text: string,
  spoken: SpokenLanguageCode = "en",
  signed: SignedLanguageCode = "ase"
): string {
  const params = new URLSearchParams({
    text: text.trim(),
    spoken,
    signed,
  });
  return `/api/sign-pose?${params.toString()}`;
}

export async function fetchSignedPoseBlob(
  text: string,
  spoken: SpokenLanguageCode = "en",
  signed: SignedLanguageCode = "ase"
): Promise<Blob> {
  const url = buildSignedPoseUrl(text, spoken, signed);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Sign animation unavailable (${response.status}). Please try again in a moment.`
    );
  }
  return response.blob();
}
