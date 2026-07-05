"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseResult {
  landmarks: Landmark[];
  worldLandmarks: Landmark[];
}

export interface UseMediaPipeReturn {
  poseRef: React.RefObject<any>;
  isLoaded: boolean;
  isDetecting: boolean;
  loadError: string | null;
  lastResult: PoseResult | null;
  startDetection: (videoElement: HTMLVideoElement, onResult: (r: PoseResult) => void) => void;
  stopDetection: () => void;
  detectImage: (image: HTMLImageElement | HTMLCanvasElement) => Promise<PoseResult | null>;
}

export function useMediaPipe(): UseMediaPipeReturn {
  const poseRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<PoseResult | null>(null);
  const onResultRef = useRef<((r: PoseResult) => void) | null>(null);
  // One-shot resolver for still-image detection
  const oneShotRef = useRef<((r: PoseResult | null) => void) | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // @ts-ignore — mediapipe has no official TS types
        const { Pose } = await import("@mediapipe/pose");
        const pose = new Pose({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5/${file}`,
        });
        pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });
        pose.onResults((results: any) => {
          if (!results.poseLandmarks) {
            // Still resolve one-shot callers so they don't hang
            if (oneShotRef.current) { oneShotRef.current(null); oneShotRef.current = null; }
            return;
          }
          const r: PoseResult = {
            landmarks: results.poseLandmarks,
            worldLandmarks: results.poseWorldLandmarks ?? [],
          };
          setLastResult(r);
          if (oneShotRef.current) { oneShotRef.current(r); oneShotRef.current = null; }
          onResultRef.current?.(r);
        });
        await pose.initialize();
        if (mounted) {
          poseRef.current = pose;
          setIsLoaded(true);
        }
      } catch (err) {
        if (mounted) {
          setLoadError(
            "Body tracking couldn't load. Check your connection (the model downloads on first use) and refresh."
          );
        }
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const stopDetection = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsDetecting(false);
    onResultRef.current = null;
  }, []);

  const startDetection = useCallback(
    (video: HTMLVideoElement, onResult: (r: PoseResult) => void) => {
      if (!poseRef.current || !isLoaded) return;
      stopDetection();
      onResultRef.current = onResult;
      setIsDetecting(true);

      const detect = async () => {
        if (!video.paused && !video.ended && poseRef.current) {
          await poseRef.current.send({ image: video });
        }
        animFrameRef.current = requestAnimationFrame(detect);
      };
      animFrameRef.current = requestAnimationFrame(detect);
    },
    [isLoaded, stopDetection]
  );

  /** Run pose detection once on a still image. Resolves null if no body is found. */
  const detectImage = useCallback(
    (image: HTMLImageElement | HTMLCanvasElement): Promise<PoseResult | null> => {
      if (!poseRef.current || !isLoaded) return Promise.resolve(null);
      return new Promise((resolve) => {
        // Safety timeout — never leave the caller hanging
        const timer = setTimeout(() => {
          if (oneShotRef.current) { oneShotRef.current = null; resolve(null); }
        }, 10000);
        oneShotRef.current = (r) => { clearTimeout(timer); resolve(r); };
        poseRef.current.send({ image }).catch(() => {
          clearTimeout(timer);
          oneShotRef.current = null;
          resolve(null);
        });
      });
    },
    [isLoaded]
  );

  useEffect(() => () => stopDetection(), [stopDetection]);

  return { poseRef, isLoaded, isDetecting, loadError, lastResult, startDetection, stopDetection, detectImage };
}
