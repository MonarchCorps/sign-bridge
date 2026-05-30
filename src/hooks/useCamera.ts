"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export type FacingMode = "user" | "environment";

export interface CameraState {
  isActive: boolean;
  error: string | null;
  hasPermission: boolean | null;
}

export function useCamera(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, setState] = useState<CameraState>({
    isActive: false,
    error: null,
    hasPermission: null,
  });
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const start = useCallback(
    async (mode: FacingMode) => {
      // Release any existing stream first — phones usually expose one camera at
      // a time, so the device must be freed before switching front/back.
      stopStream();

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            // `ideal` (not `exact`) so desktops without a rear camera still work.
            facingMode: { ideal: mode },
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
            frameRate: { ideal: 30, max: 60 },
          },
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setState({ isActive: true, error: null, hasPermission: true });
          };
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Camera access denied");
        const isPermission = error.name === "NotAllowedError";
        setState({
          isActive: false,
          error: isPermission
            ? "Camera permission denied. Please allow camera access to use sign detection."
            : `Camera error: ${error.message}`,
          hasPermission: isPermission ? false : null,
        });
      }
    },
    [stopStream, videoRef]
  );

  const startCamera = useCallback(() => start(facingMode), [start, facingMode]);

  const stopCamera = useCallback(() => {
    stopStream();
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState((s) => ({ ...s, isActive: false }));
  }, [stopStream, videoRef]);

  const flipCamera = useCallback(async () => {
    const next: FacingMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    if (streamRef.current) {
      await start(next);
    }
  }, [facingMode, start]);

  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  return { ...state, facingMode, startCamera, stopCamera, flipCamera };
}
