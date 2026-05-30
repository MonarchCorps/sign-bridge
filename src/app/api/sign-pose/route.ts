/**
 * Server-side proxy for the sign.mt text-to-pose service.
 *
 * The browser cannot call the cloud function directly: it rejects cross-origin
 * requests with 403 (the official sign.mt app injects a Firebase App-Check
 * header that third parties can't reproduce). Proxying through our own origin
 * sidesteps that entirely — the server fetch has no browser Origin to block,
 * and the browser only ever talks to our same-origin /api/sign-pose.
 */

const UPSTREAM = "https://us-central1-sign-mt.cloudfunctions.net/spoken_text_to_signed_pose";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get("text")?.trim();
  if (!text) {
    return new Response("Missing 'text' parameter", { status: 400 });
  }
  const spoken = searchParams.get("spoken") || "en";
  const signed = searchParams.get("signed") || "ase";

  const upstreamUrl = `${UPSTREAM}?text=${encodeURIComponent(text)}&spoken=${encodeURIComponent(
    spoken
  )}&signed=${encodeURIComponent(signed)}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    const upstream = await fetch(upstreamUrl, {
      headers: { Accept: "application/pose" },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!upstream.ok) {
      return new Response(`Sign service returned ${upstream.status}`, { status: 502 });
    }

    const buffer = await upstream.arrayBuffer();
    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pose",
        // Pose for a given phrase is deterministic — cache it.
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch {
    return new Response("Sign service is unreachable", { status: 504 });
  }
}
