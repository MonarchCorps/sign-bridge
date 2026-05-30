"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { HandLandmarks } from "@/lib/aslGestures";
import { mirrorLandmarks, mirroredHandLabel } from "@/lib/landmarks";

export type Handedness = "Left" | "Right";

export interface DetectedHand {
  landmarks: HandLandmarks;
  handedness: Handedness;
  score: number;
}

export interface HandDetectionState {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  hands: DetectedHand[];
  fps: number;
}

declare global {
  interface Window {
    Hands: unknown;
  }
}

export function useHandDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  enabled: boolean = true,
  /** Front (selfie) cameras are mirrored; back cameras are not. */
  mirrored: boolean = true
) {
  const [state, setState] = useState<HandDetectionState>({
    isLoading: true,
    isReady: false,
    error: null,
    hands: [],
    fps: 0,
  });

  const handsRef = useRef<unknown>(null);
  const rafRef = useRef<number | null>(null);
  const fpsCounterRef = useRef({ frames: 0, lastTime: Date.now() });

  const drawHands = useCallback(
    (canvas: HTMLCanvasElement, video: HTMLVideoElement, hands: DetectedHand[]) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (cssW === 0 || cssH === 0) return;

      // Keep the canvas backing store matched to its displayed size (×DPR) so
      // lines stay crisp and 1:1 with the video pixels.
      const dpr = window.devicePixelRatio || 1;
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const vidW = video.videoWidth || 640;
      const vidH = video.videoHeight || 480;

      // Replicate the <video>'s `object-cover` math exactly, so every joint and
      // bone lands on the real hand no matter the panel's aspect ratio. The
      // stored landmarks are already mirrored for the selfie view, which makes
      // this equivalent to the video's CSS scaleX(-1) flip.
      const scale = Math.max(cssW / vidW, cssH / vidH);
      const drawW = vidW * scale;
      const drawH = vidH * scale;
      const offX = (cssW - drawW) / 2;
      const offY = (cssH - drawH) / 2;
      const project = (lm: { x: number; y: number }) => ({
        x: offX + lm.x * drawW,
        y: offY + lm.y * drawH,
      });

      const CONNECTIONS: [number, number][] = [
        [0, 1], [1, 2], [2, 3], [3, 4], // thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // index
        [5, 9], [9, 10], [10, 11], [11, 12], // middle
        [9, 13], [13, 14], [14, 15], [15, 16], // ring
        [13, 17], [17, 18], [18, 19], [19, 20], // pinky
        [0, 17], // palm base
      ];
      // The bones that frame the palm — drawn a touch heavier.
      const PALM_BONES = new Set(["0-5", "5-9", "9-13", "13-17", "0-17"]);
      const FINGER_TIPS = new Set([4, 8, 12, 16, 20]);
      const KNUCKLES = new Set([0, 5, 9, 13, 17]);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const hand of hands) {
        const label = mirrored ? mirroredHandLabel(hand.handedness) : hand.handedness;
        const color = label === "Right" ? "#c16a48" : "#d98a3a";
        const pts = hand.landmarks.map(project);

        // Soft dark underlay keeps the skeleton readable on light backgrounds.
        ctx.strokeStyle = "rgba(20, 14, 10, 0.32)";
        for (const [a, b] of CONNECTIONS) {
          ctx.lineWidth = PALM_BONES.has(`${a}-${b}`) ? 7 : 6;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }
        // Colored bones on top.
        ctx.strokeStyle = color;
        for (const [a, b] of CONNECTIONS) {
          ctx.lineWidth = PALM_BONES.has(`${a}-${b}`) ? 4 : 3;
          ctx.beginPath();
          ctx.moveTo(pts[a].x, pts[a].y);
          ctx.lineTo(pts[b].x, pts[b].y);
          ctx.stroke();
        }

        // Joints: white core ringed in the hand color, tips & knuckles larger.
        for (let i = 0; i < pts.length; i++) {
          const r = FINGER_TIPS.has(i) ? 5.5 : KNUCKLES.has(i) ? 4.5 : 3.5;
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, r + 1.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(20, 14, 10, 0.32)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pts[i].x, pts[i].y, Math.max(1.5, r - 2.2), 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
        }

        // Readable Left/Right pill anchored below the wrist, clamped on-screen.
        const wrist = pts[0];
        ctx.font = "600 13px 'DM Sans', system-ui, sans-serif";
        const tw = ctx.measureText(label).width;
        const padX = 9;
        const ph = 22;
        const pw = tw + padX * 2;
        const lx = Math.max(4, Math.min(cssW - pw - 4, wrist.x - pw / 2));
        const ly = Math.max(4, Math.min(cssH - ph - 4, wrist.y + 16));
        ctx.beginPath();
        ctx.roundRect(lx, ly, pw, ph, 11);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.fillText(label, lx + padX, ly + ph / 2 + 0.5);
      }
    },
    [mirrored]
  );

  useEffect(() => {
    if (!enabled) return;

    let destroyed = false;

    async function loadMediaPipe() {
      try {
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js");
        await loadScript("https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js");

        if (destroyed) return;

        const { Hands } = window as unknown as {
          Hands: new (config: unknown) => {
            setOptions: (opts: unknown) => void;
            onResults: (cb: (results: HandResults) => void) => void;
            send: (input: { image: HTMLVideoElement }) => Promise<void>;
            close: () => void;
          };
        };

        interface HandResult {
          index: number;
          label: string;
          score: number;
        }

        interface HandResults {
          multiHandLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
          multiHandedness?: Array<HandResult>;
        }

        const hands = new Hands({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
          selfieMode: false,
        });

        hands.onResults((results: HandResults) => {
          if (destroyed) return;

          const detectedHands: DetectedHand[] = [];

          if (results.multiHandLandmarks && results.multiHandedness) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
              const rawLabel = results.multiHandedness[i].label as Handedness;
              const raw = results.multiHandLandmarks[i];
              detectedHands.push({
                landmarks: mirrored ? mirrorLandmarks(raw) : raw,
                handedness: rawLabel,
                score: results.multiHandedness[i].score,
              });
            }
          }

          if (canvasRef.current && videoRef.current) {
            drawHands(canvasRef.current, videoRef.current, detectedHands);
          }

          const now = Date.now();
          fpsCounterRef.current.frames++;
          if (now - fpsCounterRef.current.lastTime >= 1000) {
            const fps = fpsCounterRef.current.frames;
            fpsCounterRef.current = { frames: 0, lastTime: now };
            setState((s) => ({ ...s, hands: detectedHands, fps }));
          } else {
            setState((s) => ({ ...s, hands: detectedHands }));
          }
        });

        handsRef.current = hands;

        // Drive frames ourselves from whatever stream useCamera has attached to
        // the <video>. This keeps camera ownership (and front/back flipping) in
        // one place instead of letting MediaPipe's Camera util seize the stream.
        let sending = false;
        const loop = async () => {
          if (destroyed) return;
          const video = videoRef.current;
          const h = handsRef.current as
            | { send: (input: { image: HTMLVideoElement }) => Promise<void> }
            | null;
          if (video && h && video.readyState >= 2 && !sending) {
            sending = true;
            try {
              await h.send({ image: video });
            } catch {
              /* transient frame error — keep going */
            }
            sending = false;
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);

        setState((s) => ({ ...s, isLoading: false, isReady: true }));
      } catch (err) {
        if (!destroyed) {
          setState((s) => ({
            ...s,
            isLoading: false,
            error: err instanceof Error ? err.message : "Failed to load hand detection",
          }));
        }
      }
    }

    loadMediaPipe();

    return () => {
      destroyed = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (handsRef.current) {
        (handsRef.current as { close: () => void }).close();
        handsRef.current = null;
      }
    };
  }, [enabled, videoRef, canvasRef, drawHands, mirrored]);

  return state;
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
}
