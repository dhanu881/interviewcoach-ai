"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  Gauge,
  Lightbulb,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { MOCK_FEEDBACK_REPORT } from "@/data/mockData";
import { FeedbackReport } from "@/types/interview";

export default function FeedbackPage() {
  const [report, setReport] = useState<FeedbackReport>(MOCK_FEEDBACK_REPORT);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLiveReport, setIsLiveReport] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState<string>(
    MOCK_FEEDBACK_REPORT.questions[0]?.id || ""
  );

  useEffect(() => {
    const rawSession = sessionStorage.getItem("latestInterviewSession");
    if (!rawSession) return;

    const cachedReport = sessionStorage.getItem("latestGeneratedReport");
    const cachedForSession = sessionStorage.getItem("latestSessionHash");
    if (cachedReport && cachedForSession === rawSession) {
      try {
        const parsed = JSON.parse(cachedReport) as FeedbackReport;
        setReport(parsed);
        setIsLiveReport(true);
        setExpandedQuestion(parsed.questions[0]?.id || "");
        return;
      } catch {
        // Re-generate if cache is invalid
      }
    }

    async function generateScorecard() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: rawSession,
        });
        const data = await res.json();
        if (!res.ok || !data.report) {
          throw new Error(data.error || "Could not generate report.");
        }
        setReport(data.report);
        setIsLiveReport(true);
        setExpandedQuestion(data.report.questions[0]?.id || "");
        sessionStorage.setItem("latestGeneratedReport", JSON.stringify(data.report));
        sessionStorage.setItem("latestSessionHash", rawSession || "");
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to score session."
        );
      } finally {
        setLoading(false);
      }
    }

    generateScorecard();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-xl shadow-indigo-500/30">
          <Loader2 className="h-8 w-8 animate-spin text-white" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-white">
          Generating Your AI Scorecard...
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Analyzing your spoken answers, STAR structure, and MediaPipe eye contact timeline.
        </p>
      </div>
    );
  }

  const chartWidth = 600;
  const chartHeight = 160;
  const padX = 20;
  const padY = 16;

  const toPoints = (key: "eyeContact" | "confidence") =>
    report.timeline
      .map((pt, idx) => {
        const x =
          padX +
          (idx / Math.max(1, report.timeline.length - 1)) *
            (chartWidth - padX * 2);
        const val = pt[key];
        const y =
          chartHeight - padY - ((val - 50) / 50) * (chartHeight - padY * 2);
        return `${x},${Math.max(padY, Math.min(chartHeight - padY, y))}`;
      })
      .join(" ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {errorMsg && (
        <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
          {errorMsg} (Showing sample preview below.)
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Interview Performance Scorecard
            </h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isLiveReport
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30"
              }`}
            >
              {isLiveReport ? "Live AI Report" : "Sample Preview"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            {report.role} &bull; {report.difficulty} &bull; {report.completedAt}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/interview"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </Link>
        </div>
      </div>

      {/* Hero Score & Sub-Scores */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-indigo-950/60 to-slate-900/80 p-7 text-center backdrop-blur-xl lg:col-span-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
            Overall Readiness
          </span>

          <div className="relative mt-5 flex h-36 w-36 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="url(#scoreGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={
                  2 * Math.PI * 52 * (1 - report.overallScore / 100)
                }
              />
              <defs>
                <linearGradient
                  id="scoreGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-extrabold text-white">
                {report.overallScore}
              </span>
              <span className="text-xs text-slate-400">out of 100</span>
            </div>
          </div>

          <p className="mt-4 text-sm font-medium text-emerald-300">
            {report.overallScore >= 80
              ? "Placement Ready — Strong Delivery"
              : "Solid Foundation — Keep Polishing"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Duration: {report.duration} &bull; {report.metrics.questionsAnswered}{" "}
            questions
          </p>
        </div>

        {/* Category Breakdown & Quick Metrics */}
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-slate-900/65 p-6 backdrop-blur-xl lg:col-span-8">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">
              Competency Breakdown
            </h2>
            <div className="mt-4 space-y-4">
              {[
                {
                  label: "Technical Clarity & Depth",
                  value: report.breakdown.technicalClarity,
                  gradient: "from-blue-500 to-cyan-400",
                },
                {
                  label: "Communication & STAR Structure",
                  value: report.breakdown.communicationStructure,
                  gradient: "from-indigo-500 to-blue-400",
                },
                {
                  label: "Confidence & Camera Presence",
                  value: report.breakdown.confidenceAndPresence,
                  gradient: "from-purple-500 to-indigo-400",
                },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-200">
                      {bar.label}
                    </span>
                    <span className="font-bold text-white">{bar.value}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${bar.gradient}`}
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5 text-blue-400" />
                Eye Contact
              </div>
              <p className="mt-1 text-lg font-bold text-white">
                {report.metrics.avgEyeContact}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Gauge className="h-3.5 w-3.5 text-purple-400" />
                Speaking Pace
              </div>
              <p className="mt-1 text-lg font-bold text-white">
                {report.metrics.avgWpm} WPM
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MessageSquareText className="h-3.5 w-3.5 text-indigo-400" />
                Filler Words
              </div>
              <p className="mt-1 text-lg font-bold text-white">
                {report.metrics.fillerWords}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                Session Length
              </div>
              <p className="mt-1 text-lg font-bold text-white">
                {report.duration}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline + Strengths & Fixes */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 backdrop-blur-xl lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">
                Eye Contact &amp; Confidence Timeline
              </h2>
              <p className="text-xs text-slate-400">
                Captured locally via MediaPipe telemetry across the session
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-blue-300">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                Eye Contact
              </span>
              <span className="flex items-center gap-1.5 text-purple-300">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
                Confidence
              </span>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#070918] p-4">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-44 w-full"
              role="img"
              aria-label="Eye contact and confidence timeline chart"
            >
              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1={padX}
                  x2={chartWidth - padX}
                  y1={chartHeight * ratio}
                  y2={chartHeight * ratio}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
              ))}

              <polyline
                fill="none"
                stroke="#60a5fa"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={toPoints("eyeContact")}
              />
              <polyline
                fill="none"
                stroke="#c084fc"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={toPoints("confidence")}
              />
            </svg>
            <div className="mt-2 flex justify-between px-2 font-mono text-[11px] text-slate-500">
              {report.timeline.map((t, idx) => (
                <span key={`${t.minute}-${idx}`}>{t.minute}</span>
              ))}
            </div>
          </div>

          {report.nudgesTriggered.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {report.nudgesTriggered.map((nudge, idx) => (
                <span
                  key={`${nudge.time}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200"
                >
                  <span className="font-mono text-[11px] text-amber-300">
                    {nudge.time}
                  </span>
                  {nudge.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-950/20 p-5 backdrop-blur-xl">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Top Strengths
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {report.topStrengths.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-purple-500/25 bg-purple-950/20 p-5 backdrop-blur-xl">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-purple-300">
              <TrendingUp className="h-4 w-4" />
              High-Impact Improvements
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {report.criticalImprovements.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Question-by-Question Breakdown */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-white">
          Question-by-Question Analysis
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Expand any question to compare your delivery with an AI-polished
          sample answer
        </p>

        <div className="mt-4 space-y-3.5">
          {report.questions.map((q, index) => {
            const open = expandedQuestion === q.id;
            return (
              <div
                key={q.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl"
              >
                <button
                  type="button"
                  onClick={() => setExpandedQuestion(open ? "" : q.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-white/[0.02]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-xs font-bold text-indigo-300">
                      Q{index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white sm:text-base">
                        {q.question}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-400">
                          {q.duration}
                        </span>
                        {q.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-indigo-500/15 px-3 py-1 text-sm font-bold text-indigo-300">
                      {q.score}%
                    </span>
                    {open ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </button>

                {open && (
                  <div className="border-t border-white/10 bg-[#070918]/70 p-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                          What Worked
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {q.whatWorked}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                          How to Level Up
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {q.toImprove}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl border border-indigo-400/25 bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                        <Lightbulb className="h-3.5 w-3.5 text-purple-300" />
                        <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                        AI-Polished Sample Answer
                      </p>
                      <p className="mt-2 text-sm italic leading-relaxed text-slate-200">
                        {q.sampleRewrite}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}