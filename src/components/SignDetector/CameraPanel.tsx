"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, SwitchCamera } from "lucide-react";
import { useCamera } from "@/hooks/useCamera";
import { useHandDetection } from "@/hooks/useHandDetection";
import { smoothWordRecognition } from "@/lib/aslGestures";
import { speak, cancelSpeech, isSpeechSynthesisSupported } from "@/lib/speech";

interface CameraPanelProps {
  onTextUpdate: (text: string) => void;
  isActive: boolean;
}

const WORD_HOLD_MS = 1200;
const WORD_GAP_MS = 1800;
// After this much signing inactivity, treat the accumulated words as a finished
// sentence and (if enabled) speak it aloud for the hearing partner.
const SENTENCE_END_MS = 3500;

export default function CameraPanel({ onTextUpdate, isActive }: CameraPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    startCamera,
    stopCamera,
    isActive: isCameraActive,
    error: cameraError,
    facingMode,
    flipCamera,
  } = useCamera(videoRef);
  const mirrored = facingMode === "user";
  const { isLoading, isReady, error: detectionError, hands, fps } = useHandDetection(
    videoRef,
    canvasRef,
    isCameraActive,
    mirrored
  );

  const [recognizedText, setRecognizedText] = useState("");
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const lastWordRef = useRef<string | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedWordsRef = useRef<string>("");
  const spokenTextRef = useRef<string>("");
  const autoSpeakRef = useRef(true);

  useEffect(() => {
    autoSpeakRef.current = autoSpeak;
  }, [autoSpeak]);

  const speechSupported = isSpeechSynthesisSupported();

  // Speak the finished sentence aloud once signing pauses.
  const completeSentence = useCallback(() => {
    const sentence = addedWordsRef.current.trim();
    if (!sentence || sentence === spokenTextRef.current) return;
    spokenTextRef.current = sentence;
    if (autoSpeakRef.current) speak(sentence);
  }, []);

  const addWord = useCallback(
    (word: string) => {
      const prefix = addedWordsRef.current.length > 0 ? " " : "";
      addedWordsRef.current += prefix + word;
      setRecognizedText(addedWordsRef.current);
      onTextUpdate(addedWordsRef.current);

      // (Re)start the sentence-end timer: speak after a pause in signing.
      if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
      sentenceTimerRef.current = setTimeout(completeSentence, SENTENCE_END_MS);
    },
    [onTextUpdate, completeSentence]
  );

  const clearText = useCallback(() => {
    addedWordsRef.current = "";
    spokenTextRef.current = "";
    if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
    cancelSpeech();
    setRecognizedText("");
    onTextUpdate("");
  }, [onTextUpdate]);

  const speakNow = useCallback(() => {
    const sentence = addedWordsRef.current.trim();
    if (sentence) {
      spokenTextRef.current = sentence;
      speak(sentence);
    }
  }, []);

  const deleteLastWord = useCallback(() => {
    const parts = addedWordsRef.current.trim().split(/\s+/);
    parts.pop();
    addedWordsRef.current = parts.join(" ");
    setRecognizedText(addedWordsRef.current);
    onTextUpdate(addedWordsRef.current);
  }, [onTextUpdate]);

  useEffect(() => {
    if (!isReady || hands.length === 0) {
      setCurrentWord(null);
      setConfidence(0);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      return;
    }

    const dominantHand = [...hands].sort((a, b) => b.score - a.score)[0];
    const result = smoothWordRecognition(dominantHand.landmarks);

    if (result) {
      setCurrentWord(result.word);
      setConfidence(result.confidence);

      if (result.word !== lastWordRef.current) {
        lastWordRef.current = result.word;
        setIsHolding(false);
        if (holdTimerRef.current) clearTimeout(holdTimerRef.current);

        holdTimerRef.current = setTimeout(() => {
          addWord(result.word);
          setIsHolding(true);
          lastWordRef.current = null;

          if (gapTimerRef.current) clearTimeout(gapTimerRef.current);
          gapTimerRef.current = setTimeout(() => {
            lastWordRef.current = null;
          }, WORD_GAP_MS);
        }, WORD_HOLD_MS);
      }
    } else {
      setCurrentWord(null);
      setConfidence(0);
      lastWordRef.current = null;
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    }
  }, [hands, isReady, addWord]);

  useEffect(() => {
    if (isActive) startCamera();
    else stopCamera();
  }, [isActive, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (gapTimerRef.current) clearTimeout(gapTimerRef.current);
      if (sentenceTimerRef.current) clearTimeout(sentenceTimerRef.current);
      cancelSpeech();
    };
  }, []);

  const error = cameraError || detectionError;
  const confidencePct = Math.round(confidence * 100);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-2xl border border-stone-200 bg-stone-900 sm:min-h-0">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          playsInline
          muted
          style={{ transform: mirrored ? "scaleX(-1)" : "none" }}
        />

        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {isCameraActive && (
          <button
            type="button"
            onClick={() => flipCamera()}
            aria-label="Switch camera"
            title="Switch front / back camera"
            className="absolute right-3 top-3 flex items-center gap-1.5 rounded-xl border border-white/20 bg-stone-900/70 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-stone-900/90 active:scale-95"
          >
            <SwitchCamera className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{facingMode === "user" ? "Front" : "Back"}</span>
          </button>
        )}

        {!isCameraActive && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/95 p-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-900/50 text-teal-300">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-sm text-stone-300">
              Start the camera, then sign <span className="font-medium text-teal-300">whole words</span> (hold each sign
              ~1.2s).
            </p>
          </div>
        )}

        {isCameraActive && isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900/85">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />
            <p className="mt-3 text-sm text-stone-400">Loading hand tracking…</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-900/95 p-6">
            <p className="text-center text-sm text-red-300">{error}</p>
          </div>
        )}

        {isCameraActive && isReady && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-stone-900/70 px-3 py-1.5 backdrop-blur-sm">
            <div className="status-active" />
            <span className="text-xs font-medium text-teal-300">{fps} FPS</span>
          </div>
        )}

        <AnimatePresence>
          {currentWord && (
            <motion.div
              key={currentWord}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="absolute bottom-6 right-6"
            >
              <div
                className={`rounded-2xl border bg-stone-900/80 px-4 py-3 backdrop-blur-md ${
                  isHolding ? "border-emerald-400/60" : "border-teal-400/40"
                }`}
              >
                <p className="text-[10px] uppercase tracking-widest text-stone-400">Detected</p>
                <p className="font-display text-2xl font-bold text-white">{currentWord}</p>
                <div className="mt-2 h-1 w-24 overflow-hidden rounded-full bg-stone-700">
                  <div
                    className="h-full rounded-full bg-teal-400 transition-all"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="shrink-0 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-stone-500">Recognized words</span>
          <div className="flex flex-wrap gap-2">
            {speechSupported && (
              <>
                <button
                  type="button"
                  onClick={() => setAutoSpeak((p) => !p)}
                  aria-pressed={autoSpeak}
                  title={autoSpeak ? "Auto-speak on" : "Auto-speak off"}
                  className={`flex items-center gap-1 rounded-lg border px-3 py-1 text-xs transition ${
                    autoSpeak
                      ? "border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100"
                      : "border-stone-200 text-stone-500 hover:bg-stone-50"
                  }`}
                >
                  {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  {autoSpeak ? "Speak: on" : "Speak: off"}
                </button>
                <button
                  type="button"
                  onClick={speakNow}
                  disabled={!recognizedText}
                  className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Speak now
                </button>
              </>
            )}
            <button
              type="button"
              onClick={deleteLastWord}
              className="rounded-lg border border-stone-200 px-3 py-1 text-xs text-stone-600 hover:bg-stone-50"
            >
              Undo word
            </button>
            <button
              type="button"
              onClick={clearText}
              className="rounded-lg border border-red-200 px-3 py-1 text-xs text-red-600 hover:bg-red-50"
            >
              Clear
            </button>
          </div>
        </div>
        <p className="min-h-[3rem] text-lg leading-relaxed text-stone-800">
          {recognizedText || (
            <span className="text-stone-400">Sign a word like HELLO, YES, THANK YOU, or LOVE…</span>
          )}
        </p>
      </div>

      {isCameraActive && isReady && (
        <p className="text-center text-xs text-stone-500">
          Hold each sign steady for about 1.2 seconds. Pause briefly between words.
        </p>
      )}
    </div>
  );
}
