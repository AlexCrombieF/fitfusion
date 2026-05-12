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
  lastResult: PoseResult | null;
  startDetection: (videoElement: HTMLVideoElement, onResult: (r: PoseResult) => void) => void;
  stopDetection: () => void;
}

export function useMediaPipe(): UseMediaPipeReturn {
  const poseRef = useRef<any>(null);
  const animFrameRef = useRef<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [lastResult, setLastResult] = useState<PoseResult | null>(null);
  const onResultRef = useRef<((r: PoseResult) => void) | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // @ts-ignore — mediapipe has no official TS types
        const { Pose, POSE_CONNECTIONS } = await import("@mediapipe/pose");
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
          if (!results.poseLandmarks) return;
          const r: PoseResult = {
            landmarks: results.poseLandmarks,
            worldLandmarks: results.poseWorldLandmarks ?? [],
          };
          setLastResult(r);
          onResultRef.current?.(r);
        });
        await pose.initialize();
        if (mounted) {
          poseRef.current = pose;
          setIsLoaded(true);
        }
      } catch {
        // MediaPipe unavailable in this environment — silently degrade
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

  useEffect(() => () => stopDetection(), [stopDetection]);

  return { poseRef, isLoaded, isDetecting, lastResult, startDetection, stopDetection };
}
