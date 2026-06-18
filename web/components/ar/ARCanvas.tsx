"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Loader2, AlertCircle } from "lucide-react";
import { useMediaPipe, type PoseResult } from "@/hooks/useMediaPipe";

interface ClothingItem {
  id: string;
  name: string;
  emoji: string;
  category: string;
  color: string;
}

interface ARCanvasProps {
  selectedItems: ClothingItem[];
}

export function ARCanvas({ selectedItems }: ARCanvasProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const poseRef = useRef<PoseResult | null>(null);
  const itemsRef = useRef(selectedItems);
  itemsRef.current = selectedItems;

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [poseDetected, setPoseDetected] = useState(false);

  const { isLoaded, startDetection, stopDetection } = useMediaPipe();

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      setCameraError("Camera access denied. Click the camera icon in your browser's address bar and allow access.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    stopDetection();
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setCameraActive(false);
    setPoseDetected(false);
    poseRef.current = null;
  };

  // Start pose detection when camera + MediaPipe both ready
  useEffect(() => {
    if (!cameraActive || !isLoaded || !videoRef.current) return;
    startDetection(videoRef.current, (result) => {
      poseRef.current = result;
      setPoseDetected(true);
    });
    return () => stopDetection();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraActive, isLoaded]);

  // Canvas render loop
  useEffect(() => {
    if (!cameraActive) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Mirror the feed
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);
        ctx.restore();

        if (poseRef.current?.landmarks?.length) {
          drawClothing(ctx, canvas.width, canvas.height, poseRef.current.landmarks, itemsRef.current);
        }
      }
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [cameraActive]);

  useEffect(() => () => stopCamera(), []);

  return (
    <div className="relative h-[480px] bg-surface overflow-hidden">
      {/* Hidden video source */}
      <video ref={videoRef} className="absolute opacity-0 pointer-events-none w-1 h-1" playsInline muted />

      {/* AR canvas output */}
      <canvas ref={canvasRef} className="w-full h-full object-cover" />

      {/* Pre-activation prompt */}
      {!cameraActive && !cameraError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 rounded-3xl bg-violet/10 border border-violet/20 flex items-center justify-center mb-4"
          >
            <Camera size={28} className="text-violet" />
          </motion.div>
          <h3 className="font-display text-xl font-bold text-text-primary mb-2">AR Live Mode</h3>
          <p className="text-text-secondary text-sm text-center max-w-xs px-4 mb-6">
            Select clothes on the right, then enable your camera. They&apos;ll overlay on your body in real-time.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startCamera}
            className="btn-gold text-sm flex items-center gap-2"
          >
            <Camera size={14} />
            Enable Camera
          </motion.button>
        </div>
      )}

      {/* Camera error */}
      {cameraError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle size={32} className="text-red-400 mb-3" />
          <p className="text-text-primary font-semibold mb-1">Camera blocked</p>
          <p className="text-text-secondary text-sm mb-4">{cameraError}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => { setCameraError(null); startCamera(); }}
            className="text-sm text-gold hover:text-gold-light transition-colors"
          >
            Try again
          </motion.button>
        </div>
      )}

      {/* Overlays when camera is active */}
      {cameraActive && (
        <>
          {/* LIVE badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-void/80 backdrop-blur-sm border border-red-500/30">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-400 font-medium">LIVE</span>
          </div>

          {/* MediaPipe loading */}
          {!isLoaded && (
            <div className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-void/80 backdrop-blur-sm border border-violet/30">
              <Loader2 size={12} className="text-violet animate-spin" />
              <span className="text-xs text-violet">Loading pose AI…</span>
            </div>
          )}

          {/* Pose status */}
          {isLoaded && (
            <div className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-void/80 backdrop-blur-sm border border-border">
              <div className={`w-2 h-2 rounded-full ${poseDetected ? "bg-green-400" : "bg-yellow-400 animate-pulse"}`} />
              <span className="text-xs text-text-secondary">
                {poseDetected ? "Pose detected" : "Step into frame…"}
              </span>
            </div>
          )}

          {/* No clothes selected hint */}
          {itemsRef.current.length === 0 && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-void/80 backdrop-blur-sm border border-border">
              <p className="text-xs text-text-muted">Select clothes on the right to overlay them</p>
            </div>
          )}

          {/* Stop button */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={stopCamera}
              className="px-5 py-2 rounded-full bg-void/90 backdrop-blur-sm border border-border text-text-secondary text-xs hover:border-border-strong hover:text-text-primary transition-all"
            >
              Stop Camera
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawClothing(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  landmarks: Array<{ x: number; y: number; visibility?: number }>,
  items: ClothingItem[]
) {
  // Landmarks are normalized [0,1]. x is mirrored to match the mirrored video.
  const lm = (i: number) => ({
    x: (1 - landmarks[i].x) * w,
    y: landmarks[i].y * h,
    vis: landmarks[i].visibility ?? 1,
  });

  const lShoulder = lm(11);
  const rShoulder = lm(12);
  const lHip = lm(23);
  const rHip = lm(24);
  const lKnee = lm(25);
  const rKnee = lm(26);
  const lAnkle = lm(27);
  const rAnkle = lm(28);

  const torsoOk = lShoulder.vis > 0.4 && rShoulder.vis > 0.4 && lHip.vis > 0.4 && rHip.vis > 0.4;
  const hipOk = lHip.vis > 0.4 && rHip.vis > 0.4;

  for (const item of items) {
    ctx.save();

    if ((item.category === "Tops" || item.category === "Outerwear") && torsoOk) {
      const x = Math.min(lShoulder.x, rShoulder.x) - 18;
      const y = Math.min(lShoulder.y, rShoulder.y) - 8;
      const bw = Math.abs(lShoulder.x - rShoulder.x) + 36;
      const bh = (lHip.y + rHip.y) / 2 - y + 18;

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = item.color;
      roundRect(ctx, x, y, bw, bh, 12);
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.font = `${Math.max(20, Math.min(bw * 0.13, 30))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.emoji, x + bw / 2, y + bh / 2);

    } else if (item.category === "Bottoms" && hipOk) {
      const midHipX = (lHip.x + rHip.x) / 2;
      const hipY = (lHip.y + rHip.y) / 2;
      const kneeY = (lKnee.y + rKnee.y) / 2;
      const bw = Math.abs(lHip.x - rHip.x) + 28;
      const bh = Math.max(kneeY - hipY + 20, 60);

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = item.color;
      roundRect(ctx, midHipX - bw / 2, hipY, bw, bh, 8);
      ctx.fill();

      ctx.globalAlpha = 0.9;
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.emoji, midHipX, hipY + bh / 2);

    } else if (item.category === "Footwear") {
      for (const ankle of [lAnkle, rAnkle]) {
        if (ankle.vis > 0.35) {
          ctx.globalAlpha = 0.9;
          ctx.font = "28px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(item.emoji, ankle.x, ankle.y);
        }
      }

    } else if (item.category === "Accessories" && hipOk) {
      const beltX = (lHip.x + rHip.x) / 2;
      const beltY = (lHip.y + rHip.y) / 2 - 8;
      ctx.globalAlpha = 0.9;
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.emoji, beltX, beltY);
    }

    ctx.restore();
  }
}
