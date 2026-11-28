"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Eye,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  ScanFace,
  Sparkles,
  User,
  Volume2,
  Zap,
} from "lucide-react";
import { useLiveInterview } from "@/hooks/useLiveInterview";
import { useMediaPipeVision } from "@/hooks/useMediaPipeVision";
import {
  CoachingNudge,
  NudgeCategory,
  StarProgress,
  TranscriptEntry,
} from "@/types/interview";

function InterviewStudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "Software Engineer Intern";
  const difficulty = searchParams.get("difficulty") || "Placement Round";
  const context = searchParams.get("context") || "";

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const elapsedRef = useRef(0);
  const visionHistoryRef = useRef<
    Array<{ minute: string; eyeContact: number; confidence: number }>
  >([]);
  const nudgesHistoryRef = useRef<
    Array<{ time: string; label: string; category: NudgeCategory }>
  >([]);

  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [showVisionOverlay, setShowVisionOverlay] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(1);

  const [star, setStar] = useState<StarProgress>({
    situation: false,
    task: false,
    action: false,
    result: false,
  });

  const [activeNudge, setActiveNudge] = useState<CoachingNudge | null>({
    id: "nudge-init",
    category: "structure",
    message:
      'Click "Connect Live AI Voice" below to start your real-time spoken mock interview.',
    severity: "info",
    timestampSec: 0,
  });

  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const rem = (sec % 60).toString().padStart(2, "0");
    return `${mins}:${rem}`;
  };

  // Real MediaPipe Edge Vision
  const {
    modelReady,
    modelError,
    faceDetected,
    eyeContactPct,
    headStabilityPct,
    composurePct,
  } = useMediaPipeVision({
    videoRef,
    canvasRef,
    enabled: cameraOn && !cameraError,
    showOverlay: showVisionOverlay,
  });

  // Merge streaming transcript chunks cleanly by speaker turn
  const handleTranscript = useCallback((speaker: "ai" | "user", text: string) => {
    const timeStr = formatTimer(elapsedRef.current);
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        return [
          ...prev.slice(0, -1),
          { ...last, text: `${last.text}${text}` },
        ];
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          speaker,
          text,
          timestamp: timeStr,
        },
      ];
    });
  }, []);

  // Handle Gemini Live Function Calls
  const handleToolCall = useCallback(
    (name: string, args: Record<string, unknown>) => {
      const timeStr = formatTimer(elapsedRef.current);

      if (name === "showCoachingNudge") {
        const category = (args.category as NudgeCategory) || "structure";
        const message = String(
          args.message || "Keep your answer concise and structured."
        );
        const severity = args.severity === "warn" ? "warn" : "info";

        setActiveNudge({
          id: String(Date.now()),
          category,
          message,
          severity,
          timestampSec: elapsedRef.current,
        });

        nudgesHistoryRef.current.push({
          time: timeStr,
          label: message,
          category,
        });
      } else if (name === "updateStarTracker") {
        setStar({
          situation: Boolean(args.situation),
          task: Boolean(args.task),
          action: Boolean(args.action),
          result: Boolean(args.result),
        });
      } else if (name === "advanceQuestion") {
        const qNum = Number(args.questionNumber);
        if (!Number.isNaN(qNum) && qNum >= 1) {
          setQuestionIndex(qNum);
        }
      }
    },
    []
  );

  // Real Gemini Live WebSocket Voice Hook
  const {
    status: liveStatus,
    aiState,
    errorMsg: liveError,
    connect,
    disconnect,
    sendVisionTelemetry,
  } = useLiveInterview({
    micOn,
    onTranscript: handleTranscript,
    onToolCall: handleToolCall,
  });

  // Session timer (starts ticking once connected)
  useEffect(() => {
    if (liveStatus !== "connected") return;
    const timer = setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
    }, 1000);
    return () => clearInterval(timer);
  }, [liveStatus]);

  // Send compact MediaPipe vision telemetry to Gemini Live every 4 seconds
  const latestVisionRef = useRef({
    eyeContactPct,
    headStabilityPct,
    composurePct,
    faceDetected,
  });
  useEffect(() => {
    latestVisionRef.current = {
      eyeContactPct,
      headStabilityPct,
      composurePct,
      faceDetected,
    };
  }, [eyeContactPct, headStabilityPct, composurePct, faceDetected]);

 const lastTelemetryAlertRef = useRef(0);

  useEffect(() => {
    if (liveStatus !== "connected") return;

    const interval = setInterval(() => {
      const v = latestVisionRef.current;
      if (!v.faceDetected) return;

      // Always record chart data locally for the final scorecard
      visionHistoryRef.current.push({
        minute: formatTimer(elapsedRef.current),
        eyeContact: v.eyeContactPct,
        confidence: Math.round((v.eyeContactPct + v.composurePct) / 2),
      });

      // Only send a silent alert to Gemini when eye contact dips < 65% (15s cooldown)
      const now = Date.now();
      if (v.eyeContactPct < 65 && now - lastTelemetryAlertRef.current > 15000) {
        lastTelemetryAlertRef.current = now;
        sendVisionTelemetry(
          `[BACKGROUND_SENSOR_ONLY - DO NOT SPEAK OR INTERRUPT THE USER] eyeContact=${v.eyeContactPct}%, headStability=${v.headStabilityPct}%. Call showCoachingNudge silently if appropriate.`
        );
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [liveStatus, sendVisionTelemetry]);
  
  // Browser webcam preview
  useEffect(() => {
    let mounted = true;

    async function startCamera() {
      if (!cameraOn) {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Webcam API unavailable in this browser context.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720, facingMode: "user" },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setCameraError(null);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (mounted) {
          setCameraError(
            "Camera preview paused (allow webcam permission to activate Edge Vision)."
          );
        }
      }
    }

    startCamera();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraOn]);

  const handleStartLiveVoice = () => {
    setTranscript([]);
    elapsedRef.current = 0;
    setElapsedSec(0);
    visionHistoryRef.current = [];
    nudgesHistoryRef.current = [];
    setActiveNudge(null);
    connect({ role, difficulty, context });
  };

  const handleEndInterview = () => {
    disconnect();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    // Save real session snapshot for Step 7 Scorecard generation
    try {
      sessionStorage.setItem(
        "latestInterviewSession",
        JSON.stringify({
          role,
          difficulty,
          duration: formatTimer(elapsedRef.current),
          transcript,
          visionTimeline: visionHistoryRef.current,
          nudgesTriggered: nudgesHistoryRef.current,
        })
      );
    } catch {
      // Ignore storage errors
    }

    router.push("/feedback");
  };

  const wordCount = transcript
    .filter((t) => t.speaker === "user")
    .reduce((acc, t) => acc + t.text.trim().split(/\s+/).filter(Boolean).length, 0);
  const speakingWpm =
    elapsedSec > 10 && wordCount > 0
      ? Math.round((wordCount / elapsedSec) * 60)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Session Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
              liveStatus === "connected"
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : liveStatus === "connecting"
                ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
                : "bg-slate-500/15 text-slate-300 ring-white/15"
            }`}
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                liveStatus === "connected" ? "animate-pulse" : ""
              }`}
            />
            {liveStatus === "connected"
              ? "GEMINI LIVE ACTIVE"
              : liveStatus === "connecting"
              ? "CONNECTING..."
              : "READY TO START"}
          </span>
          <div>
            <h1 className="text-sm font-semibold text-white sm:text-base">
              {role}
            </h1>
            <p className="text-xs text-slate-400">
              {difficulty} &bull; Question {questionIndex} of 4
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`hidden rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${
              modelReady
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
            }`}
          >
            {modelReady
              ? faceDetected
                ? "MediaPipe: Face Locked"
                : "MediaPipe: Searching Face"
              : modelError || "Loading Edge Vision..."}
          </span>
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-sm font-semibold text-indigo-200">
            {formatTimer(elapsedSec)}
          </div>
          <button
            type="button"
            onClick={() => setShowVisionOverlay((v) => !v)}
            className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition sm:inline-flex ${
              showVisionOverlay
                ? "border-blue-400/40 bg-blue-500/15 text-blue-200"
                : "border-white/10 bg-white/5 text-slate-400"
            }`}
          >
            <ScanFace className="h-3.5 w-3.5" />
            HUD {showVisionOverlay ? "On" : "Off"}
          </button>
        </div>
      </div>

      {/* Live Error Banner if Relay isn't reachable */}
      {liveError && (
        <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-950/50 px-4 py-3 text-xs text-rose-200 sm:text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          {liveError}
        </div>
      )}

      {/* Main 3-Zone Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#090c1d] shadow-2xl">
            {cameraOn && !cameraError ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full -scale-x-100 object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950/50 to-slate-950 p-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-indigo-400/30 bg-indigo-500/15">
                  <User className="h-9 w-9 text-indigo-300" />
                </div>
                <p className="mt-4 text-sm font-medium text-slate-200">
                  {cameraError || "Camera is turned off"}
                </p>
              </div>
            )}

            {showVisionOverlay && (
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-5 top-5 h-7 w-7 rounded-tl-lg border-l-2 border-t-2 border-blue-400/70" />
                <div className="absolute right-5 top-5 h-7 w-7 rounded-tr-lg border-r-2 border-t-2 border-blue-400/70" />
                <div className="absolute bottom-5 left-5 h-7 w-7 rounded-bl-lg border-b-2 border-l-2 border-purple-400/70" />
                <div className="absolute bottom-5 right-5 h-7 w-7 rounded-br-lg border-b-2 border-r-2 border-purple-400/70" />

                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-white/15 bg-black/55 px-3 py-1.5 backdrop-blur-md">
                  <Eye className="h-3.5 w-3.5 text-blue-400" />
                  <span className="font-mono text-[11px] font-medium text-slate-100">
                    {faceDetected
                      ? `EYE CONTACT ${eyeContactPct}%`
                      : "LOOKING FOR FACE..."}
                  </span>
                </div>
              </div>
            )}

            {/* Floating AI Orb */}
            <div className="absolute right-4 top-4 flex items-center gap-3 rounded-2xl border border-indigo-400/30 bg-slate-950/75 px-3.5 py-2.5 backdrop-blur-xl">
              <div className="relative flex h-10 w-10 items-center justify-center">
                <span
                  className={`absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 blur-md ${
                    aiState === "speaking"
                      ? "animate-orb-breathe opacity-90"
                      : "opacity-45"
                  }`}
                />
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 ring-2 ring-white/25">
                  {aiState === "speaking" ? (
                    <Volume2 className="h-4 w-4 text-white" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-white" />
                  )}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Gemini Coach</p>
                <p className="text-[11px] capitalize text-indigo-300">
                  {liveStatus !== "connected"
                    ? "Standby"
                    : aiState === "speaking"
                    ? "Speaking..."
                    : "Listening to you"}
                </p>
              </div>
            </div>

            {/* Coaching Nudge Toast */}
            {activeNudge && (
              <div className="absolute bottom-4 left-4 right-4 mx-auto max-w-xl">
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-xl ${
                    activeNudge.severity === "warn"
                      ? "border-amber-400/40 bg-amber-950/80 text-amber-100"
                      : "border-indigo-400/40 bg-slate-950/85 text-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {activeNudge.severity === "warn" ? (
                      <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
                    ) : (
                      <Zap className="h-5 w-5 shrink-0 text-indigo-400" />
                    )}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                        Live AI Coaching Nudge
                      </p>
                      <p className="text-xs font-medium sm:text-sm">
                        {activeNudge.message}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNudge(null)}
                    className="rounded-lg px-2 py-1 text-xs text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMicOn((m) => !m)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  micOn
                    ? "bg-white/10 text-white hover:bg-white/15"
                    : "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40"
                }`}
              >
                {micOn ? (
                  <Mic className="h-4 w-4 text-emerald-400" />
                ) : (
                  <MicOff className="h-4 w-4" />
                )}
                {micOn ? "Mic Live" : "Muted"}
              </button>

              <button
                type="button"
                onClick={() => setCameraOn((c) => !c)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  cameraOn
                    ? "bg-white/10 text-white hover:bg-white/15"
                    : "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/40"
                }`}
              >
                {cameraOn ? (
                  <Camera className="h-4 w-4 text-blue-400" />
                ) : (
                  <CameraOff className="h-4 w-4" />
                )}
                {cameraOn ? "Cam On" : "Cam Off"}
              </button>

              {micOn && liveStatus === "connected" && (
                <div
                  className="hidden h-7 items-center gap-1 px-2 sm:flex"
                  aria-hidden="true"
                >
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      style={{ animationDelay: `${bar * 120}ms` }}
                      className="animate-wave-bar h-5 w-1 rounded-full bg-gradient-to-t from-blue-500 to-purple-400"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {liveStatus !== "connected" ? (
                <button
                  type="button"
                  disabled={liveStatus === "connecting"}
                  onClick={handleStartLiveVoice}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-50 sm:text-sm"
                >
                  <PhoneCall className="h-4 w-4" />
                  {liveStatus === "connecting"
                    ? "Connecting Voice..."
                    : "Connect Live AI Voice"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEndInterview}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-900/30 transition hover:brightness-110 sm:text-sm"
                >
                  <PhoneOff className="h-4 w-4" />
                  End &amp; Score
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Real-Time Hybrid Telemetry
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] text-slate-400">Eye Contact</p>
                <p className="mt-1 text-xl font-bold text-white">
                  {faceDetected ? `${eyeContactPct}%` : "--"}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-400 transition-all duration-300"
                    style={{ width: `${faceDetected ? eyeContactPct : 0}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] text-slate-400">Head Stability</p>
                <p className="mt-1 text-xl font-bold text-white">
                  {faceDetected ? `${headStabilityPct}%` : "--"}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-400 transition-all duration-300"
                    style={{
                      width: `${faceDetected ? headStabilityPct : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] text-slate-400">Composure</p>
                <p className="mt-1 text-xl font-bold text-white">
                  {faceDetected ? `${composurePct}%` : "--"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[11px] text-slate-400">Speaking Pace</p>
                <p className="mt-1 text-xl font-bold text-white">
                  {speakingWpm > 0 ? speakingWpm : "--"}{" "}
                  <span className="text-[11px] font-normal text-slate-400">
                    WPM
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* STAR Rubric Tracker */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                STAR Structure Tracker
              </h2>
              <span className="text-[11px] font-medium text-indigo-300">
                Live AI Tools
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {(
                [
                  { key: "situation", label: "Situation", short: "S" },
                  { key: "task", label: "Task", short: "T" },
                  { key: "action", label: "Action", short: "A" },
                  { key: "result", label: "Result", short: "R" },
                ] as const
              ).map((step) => {
                const done = star[step.key];
                return (
                  <div
                    key={step.key}
                    className={`flex flex-col items-center rounded-xl border p-2.5 transition ${
                      done
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                        : "border-white/10 bg-white/[0.02] text-slate-400"
                    }`}
                  >
                    <span className="text-sm font-bold">{step.short}</span>
                    <span className="mt-0.5 text-[10px]">{step.label}</span>
                    {done && (
                      <CheckCircle2 className="mt-1 h-3 w-3 text-emerald-400" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Transcript Feed */}
          <div className="flex flex-1 flex-col rounded-3xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Live Captions
              </h2>
              <span className="text-[11px] text-slate-500">
                Audio Transcript
              </span>
            </div>

            <div className="mt-3 flex max-h-[270px] flex-col gap-3 overflow-y-auto pr-1">
              {transcript.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  Live captions will appear here once you connect voice.
                </p>
              ) : (
                transcript.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-2xl p-3 text-xs leading-relaxed ${
                      entry.speaker === "ai"
                        ? "border border-indigo-500/20 bg-indigo-500/10 text-slate-200"
                        : "border border-white/10 bg-white/[0.04] text-slate-300"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className={`font-semibold ${
                          entry.speaker === "ai"
                            ? "text-indigo-300"
                            : "text-blue-300"
                        }`}
                      >
                        {entry.speaker === "ai" ? "InterviewCoach AI" : "You"}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p>{entry.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-400">
          Initializing Interview Studio...
        </div>
      }
    >
      <InterviewStudioContent />
    </Suspense>
  );
}