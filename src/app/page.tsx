import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Eye,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
  BarChart3,
} from "lucide-react";

const FEATURES = [
  {
    icon: Mic,
    title: "Real-Time Two-Way Voice",
    description:
      "Natural, low-latency spoken interviews with seamless interruption handling—just like talking to a senior engineer.",
    accent: "from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400",
  },
  {
    icon: Eye,
    title: "On-Device Edge Vision",
    description:
      "MediaPipe tracks eye contact, head stability, and facial composure locally in your browser at 30 FPS with zero video upload.",
    accent: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30 text-indigo-400",
  },
  {
    icon: Zap,
    title: "Silent Coaching Actions",
    description:
      "Intelligent function calling flashes subtle STAR progress pills and gaze nudges on screen without breaking your speaking flow.",
    accent: "from-purple-500/20 to-fuchsia-500/20 border-purple-500/30 text-purple-400",
  },
  {
    icon: BarChart3,
    title: "Evidence-Backed Scorecards",
    description:
      "Get question-by-question grades, confidence timelines, speaking pace metrics, and AI-rewritten sample answers.",
    accent: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400",
  },
];

export default function LandingPage() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              Powered by Edge Vision + Gemini Live Multimodal AI
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Ace every interview with{" "}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                human-like AI coaching
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Practice live mock interviews on demand. InterviewCoach AI listens to your
              voice, observes your eye contact and posture locally via webcam, and delivers
              real-time coaching nudges and detailed scorecards.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/interview"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-current" />
                Launch Live Studio
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Trust / Value Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                24/7 Placement Prep
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                Private Edge Webcam Analysis
              </span>
              <span className="flex items-center gap-1.5">
                <Brain className="h-4 w-4 text-purple-400" />
                STAR &amp; Technical Rubrics
              </span>
            </div>
          </div>

          {/* Right Interactive Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-[#090b1a]/95 p-5 shadow-2xl shadow-indigo-950/50 backdrop-blur-xl">
              {/* Top Window Bar */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-xs font-medium text-slate-400">
                    Live Interview Studio • SWE Intern
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  LIVE HYBRID AI
                </span>
              </div>

              {/* Simulated Studio Grid */}
              <div className="mt-4 grid gap-4 sm:grid-cols-5">
                {/* Simulated Webcam + AI Orb */}
                <div className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800/70 via-indigo-950/40 to-slate-950 p-4 sm:col-span-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-black/50 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                      Edge Vision: Active
                    </span>
                    <div className="flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/15 px-2.5 py-1">
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-gradient-to-r from-blue-400 to-purple-400" />
                      <span className="text-[11px] font-medium text-purple-200">
                        AI Speaking
                      </span>
                    </div>
                  </div>

                  {/* Center Gaze Reticle Graphic */}
                  <div className="mx-auto my-auto flex flex-col items-center">
                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-dashed border-blue-400/40 bg-blue-500/5">
                      <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-blue-500/30 to-purple-500/30 blur-md" />
                      <Eye className="absolute h-7 w-7 text-blue-300" />
                    </div>
                    <span className="mt-2 font-mono text-[11px] text-blue-300/90">
                      GAZE LOCKED • 88%
                    </span>
                  </div>

                  {/* Simulated Function Call Toast */}
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 backdrop-blur-md">
                    <p className="text-[11px] font-semibold text-amber-200">
                      Coach Nudge • Structure
                    </p>
                    <p className="text-[11px] text-amber-100/80">
                      Great action steps—quantify your final result!
                    </p>
                  </div>
                </div>

                {/* Right Mini Metrics */}
                <div className="flex flex-col justify-between gap-3 sm:col-span-2">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-[11px] font-medium text-slate-400">Eye Contact</p>
                    <p className="mt-1 text-2xl font-bold text-white">88%</p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-blue-500 to-indigo-400" />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-[11px] font-medium text-slate-400">Speaking Pace</p>
                    <p className="mt-1 text-2xl font-bold text-white">
                      134 <span className="text-xs font-normal text-slate-400">WPM</span>
                    </p>
                    <p className="mt-1 text-[11px] text-emerald-400">Optimal clarity zone</p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                    <p className="text-[11px] font-medium text-slate-400">STAR Tracker</p>
                    <div className="mt-2 grid grid-cols-4 gap-1.5 text-center text-[11px] font-bold">
                      <span className="rounded-md bg-emerald-500/20 py-1 text-emerald-300 ring-1 ring-emerald-500/30">
                        S
                      </span>
                      <span className="rounded-md bg-emerald-500/20 py-1 text-emerald-300 ring-1 ring-emerald-500/30">
                        T
                      </span>
                      <span className="rounded-md bg-indigo-500/25 py-1 text-indigo-200 ring-1 ring-indigo-400/40">
                        A
                      </span>
                      <span className="rounded-md bg-white/5 py-1 text-slate-500">
                        R
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hybrid AI Architecture Highlights */}
      <section className="border-t border-white/10 bg-white/[0.015] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-indigo-400">
              Built for Realistic Practice
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Edge Vision meets Real-Time Voice Intelligence
            </p>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Designed for campus placements, internship loops, and early-career engineering roles.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-2xl border border-white/10 bg-slate-900/50 p-6 transition-all hover:-translate-y-1 hover:border-indigo-400/35 hover:bg-slate-900/80"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${feat.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-white">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-indigo-400/25 bg-gradient-to-r from-blue-950/70 via-indigo-950/70 to-purple-950/70 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h3 className="text-2xl font-bold text-white">
              Ready for your next placement round?
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              Configure a target role in 15 seconds and get instant multimodal coaching.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Configure Role
            </Link>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
            >
              View Sample Scorecard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
