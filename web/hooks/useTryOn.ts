"use client";

import { useState, useCallback, useRef } from "react";
import { tryOnApi } from "@/lib/api";
import { useTryOnStore } from "@/lib/store";
import toast from "react-hot-toast";

export type TryOnStatus = "idle" | "uploading" | "queued" | "processing" | "completed" | "error";

export interface UseTryOnReturn {
  status: TryOnStatus;
  progress: number;
  resultUrl: string | null;
  jobId: string | null;
  isLoading: boolean;
  submit: (userPhotoDataUrl: string, clothingItemIds: string[], fitMode?: string) => Promise<void>;
  reset: () => void;
  error: string | null;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)![1];
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
  return new Blob([array], { type: mime });
}

export function useTryOn(): UseTryOnReturn {
  const [status, setStatus] = useState<TryOnStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { setJob, setResult, setProcessing } = useTryOnStore();

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  const pollStatus = useCallback((id: string) => {
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await tryOnApi.status(id);
        setProgress(data.progress ?? 50);

        if (data.status === "completed" && data.result_url) {
          stopPolling();
          setStatus("completed");
          setResultUrl(data.result_url);
          setResult(data.result_url);
          setProcessing(false);
          toast.success("Try-on complete! Looking great ✨");
        } else if (data.status === "failed") {
          stopPolling();
          setStatus("error");
          setError(data.error ?? "Render failed");
          setProcessing(false);
          toast.error("Render failed. Please try again.");
        } else {
          setStatus(data.status as TryOnStatus);
        }
      } catch {
        // network blip — keep polling
      }
    }, 2500);
  }, [setResult, setProcessing]);

  const submit = useCallback(
    async (userPhotoDataUrl: string, clothingItemIds: string[], fitMode = "regular") => {
      if (!userPhotoDataUrl || clothingItemIds.length === 0) return;
      stopPolling();
      setStatus("uploading");
      setProgress(5);
      setError(null);
      setResultUrl(null);

      try {
        const photoBlob = dataUrlToBlob(userPhotoDataUrl);
        const formData = new FormData();
        formData.append("user_photo", photoBlob, "photo.jpg");
        formData.append("clothing_ids", clothingItemIds.join(","));
        formData.append("fit_mode", fitMode);

        setStatus("queued");
        setProgress(15);
        const { data: job } = await tryOnApi.submit(formData);

        setJobId(job.id);
        setJob(job.id);
        setStatus("processing");
        setProgress(30);
        pollStatus(job.id);
      } catch (err: any) {
        setStatus("error");
        setError(err?.response?.data?.detail ?? "Submission failed");
        setProcessing(false);
        toast.error("Could not start try-on. Check your connection.");
      }
    },
    [setJob, setProcessing, pollStatus]
  );

  const reset = useCallback(() => {
    stopPolling();
    setStatus("idle");
    setProgress(0);
    setResultUrl(null);
    setJobId(null);
    setError(null);
  }, []);

  return {
    status,
    progress,
    resultUrl,
    jobId,
    isLoading: status !== "idle" && status !== "completed" && status !== "error",
    submit,
    reset,
    error,
  };
}
