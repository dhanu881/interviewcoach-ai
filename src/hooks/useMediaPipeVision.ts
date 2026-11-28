"use client";

import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { computeVisionMetrics } from "@/lib/visionMetrics";

interface UseMediaPipeVisionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  enabled: boolean;
  showOverlay: boolean;
}

let cachedLandmarkerPromise: Promise<FaceLandmarker> | null = null;
let lastGlobalTimestampMs = 0;

async function getSharedLandmarker(): Promise<FaceLandmarker> {
  if (cachedLandmarkerPromise) return cachedLandmarkerPromise;

  cachedLandmarkerPromise = (async () => {
    const originalConsoleError = console.error;
    // TFLite WASM prints benign "INFO:" logs to stderr -> console.error
    console.error = (...args: unknown[]) => {
      const first = typeof args[0] === "string" ? args[0] : "";
      if (first.startsWith("INFO:")) {
        console.info(...args);
        return;
      }
      originalConsoleError(...args);
    };

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
      );
      const modelUrl =
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: modelUrl, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      } catch {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: modelUrl, delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      }
    } catch (err) {
      cachedLandmarkerPromise = null;
      throw err;
    } finally {
      console.error = originalConsoleError;
    }
  })();

  return cachedLandmarkerPromise;
}

export function useMediaPipeVision({
  videoRef,
  canvasRef,
  enabled,
  showOverlay,
}: UseMediaPipeVisionOptions) {
  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [eyeContactPct, setEyeContactPct] = useState(85);
  const [headStabilityPct, setHeadStabilityPct] = useState(90);
  const [composurePct, setComposurePct] = useState(84);

  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const prevNoseRef = useRef<{ x: number; y: number } | null>(null);
  const smoothedRef = useRef({ eye: 85, stability: 90, composure: 84 });
  const lastDetectMsRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const showOverlayRef = useRef(showOverlay);

  useEffect(() => {
    showOverlayRef.current = showOverlay;
  }, [showOverlay]);

  useEffect(() => {
    let cancelled = false;

    getSharedLandmarker()
      .then((landmarker) => {
        if (!cancelled) {
          landmarkerRef.current = landmarker;
          setModelReady(true);
          setModelError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.warn("MediaPipe init failed:", err);
          setModelError(
            "Edge vision failed to load (check internet for model WASM)."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!enabled || !modelReady) return;

    let rafId = 0;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);

      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      if (
        !video ||
        !landmarker ||
        video.readyState < 2 ||
        video.videoWidth === 0
      ) {
        return;
      }

      if (nowMs - lastDetectMsRef.current < 150) return;
      if (video.currentTime === lastVideoTimeRef.current) return;

      lastDetectMsRef.current = nowMs;
      lastVideoTimeRef.current = video.currentTime;

      const safeTimestamp = Math.max(
        lastGlobalTimestampMs + 1,
        Math.round(nowMs)
      );
      lastGlobalTimestampMs = safeTimestamp;

      const result = landmarker.detectForVideo(video, safeTimestamp);
      const landmarks = result.faceLandmarks?.[0];
      const blendshapes = result.faceBlendshapes?.[0]?.categories;

      const { metrics, nextNose } = computeVisionMetrics(
        landmarks,
        blendshapes,
        prevNoseRef.current
      );
      prevNoseRef.current = nextNose;

      if (metrics.faceDetected) {
        smoothedRef.current = {
          eye: smoothedRef.current.eye * 0.72 + metrics.eyeContact * 0.28,
          stability:
            smoothedRef.current.stability * 0.75 + metrics.headStability * 0.25,
          composure:
            smoothedRef.current.composure * 0.78 + metrics.composure * 0.22,
        };

        setFaceDetected(true);
        setEyeContactPct(Math.round(smoothedRef.current.eye));
        setHeadStabilityPct(Math.round(smoothedRef.current.stability));
        setComposurePct(Math.round(smoothedRef.current.composure));
      } else {
        setFaceDetected(false);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        if (
          canvas.width !== video.videoWidth ||
          canvas.height !== video.videoHeight
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (showOverlayRef.current && landmarks) {
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);

            const keyIndices = [1, 33, 133, 362, 263, 468, 473];
            for (const idx of keyIndices) {
              const pt = landmarks[idx];
              if (!pt) continue;
              const x = pt.x * canvas.width;
              const y = pt.y * canvas.height;
              const isIris = idx === 468 || idx === 473;

              ctx.beginPath();
              ctx.arc(x, y, isIris ? 5 : 2.5, 0, Math.PI * 2);
              ctx.fillStyle = isIris
                ? "rgba(168, 85, 247, 0.9)"
                : "rgba(96, 165, 250, 0.75)";
              ctx.fill();
            }

            ctx.restore();
          }
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [enabled, modelReady, videoRef, canvasRef]);

  return {
    modelReady,
    modelError,
    faceDetected,
    eyeContactPct,
    headStabilityPct,
    composurePct,
  };
}