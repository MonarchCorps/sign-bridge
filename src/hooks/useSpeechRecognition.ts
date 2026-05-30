"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Web Speech API (SpeechRecognition) wrapper for the speech -> avatar
 * direction. Browser built-in, zero cost, no API key. Degrades gracefully
 * when unsupported (Firefox, some mobile browsers) so callers can fall back
 * to typed input.
 */

// The Web Speech API types are not in the standard DOM lib, so we model the
// slice we use here.
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent {
  error: string;
}
interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export interface SpeechRecognitionState {
  isSupported: boolean;
  isListening: boolean;
  interim: string;
  /** Most recent finalized phrase. Changes identity each time so effects fire. */
  finalChunk: { text: string; id: number } | null;
  error: string | null;
}

export function useSpeechRecognition(lang = "en-US") {
  const [state, setState] = useState<SpeechRecognitionState>({
    isSupported: false,
    isListening: false,
    interim: "",
    finalChunk: null,
    error: null,
  });

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeRef = useRef(false);
  const finalIdRef = useRef(0);

  useEffect(() => {
    setState((s) => ({ ...s, isSupported: getRecognitionCtor() !== null }));
  }, []);

  const stop = useCallback(() => {
    activeRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
    setState((s) => ({ ...s, isListening: false, interim: "" }));
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setState((s) => ({
        ...s,
        isSupported: false,
        error: "Speech recognition is not supported in this browser. Please type instead.",
      }));
      return;
    }

    // Restarting cleanly avoids "already started" errors.
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        /* ignore */
      }
    }

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (final.trim()) {
        finalIdRef.current += 1;
        const id = finalIdRef.current;
        setState((s) => ({
          ...s,
          interim: "",
          finalChunk: { text: final.trim(), id },
        }));
      } else {
        setState((s) => ({ ...s, interim: interim.trim() }));
      }
    };

    recognition.onerror = (event) => {
      // "no-speech" and "aborted" are expected lifecycle events, not errors.
      if (event.error === "no-speech" || event.error === "aborted") return;
      const message =
        event.error === "not-allowed"
          ? "Microphone permission denied. Please allow mic access or type instead."
          : `Speech error: ${event.error}`;
      setState((s) => ({ ...s, error: message }));
    };

    recognition.onend = () => {
      // Auto-restart while the user still wants to listen (recognition stops
      // itself after silence on some browsers).
      if (activeRef.current && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch {
          /* ignore double-start */
        }
      }
    };

    recognitionRef.current = recognition;
    activeRef.current = true;

    try {
      recognition.start();
      setState((s) => ({ ...s, isListening: true, error: null, interim: "" }));
    } catch (err) {
      setState((s) => ({
        ...s,
        isListening: false,
        error: err instanceof Error ? err.message : "Could not start microphone.",
      }));
    }
  }, [lang]);

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          /* ignore */
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  return { ...state, start, stop };
}
