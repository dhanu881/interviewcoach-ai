"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Clock,
  Eye,
  Flame,
  Play,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { RECENT_SESSIONS, ROLE_PRESETS } from "@/data/mockData";
import { DifficultyLevel } from "@/types/interview";

const DIFFICULTIES: DifficultyLevel[] = [
  "Warmup",
  "Placement Round",
  "Senior / FAANG",
];

export default function DashboardPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState(ROLE_PRESETS[0].title);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Placement Round");
  const [jobContext, setJobContext] = useState(ROLE_PRESETS[0].sampleFocus);

  const handleSelectPreset = (preset: (typeof ROLE_PRESETS)[number]) => {
    setSelectedRole(preset.title);
    setDifficulty(preset.defaultDifficulty);
    setJobContext(preset.sampleFocus);
  };

  const handleStartInterview = () => {
    const params = new URLSearchParams({
      role: selectedRole,
      difficulty,
      context: jobContext.slice(0, 240),
    });
    router.push(`/interview?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Candidate Workspace
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Interview Preparation Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Pick a target track, review past confidence metrics, or jump straight into a live mock session.
          </p>
        </div>
        <button
          type="button"
          onClick={handleStartInterview}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
        >
          <Play className="h-4 w-4 fill-current" />
          Quick Start: {selectedRole}
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Readiness Score</span>
            <Award className="h-4 w-4 text-purple-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            84<span className="text-base font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" /> +8 pts vs last week
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Avg. Eye Contact</span>
            <Eye className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">82%</p>
          <p className="mt-1 text-xs text-slate-400">Target benchmark: &ge; 80%</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Mock Sessions</span>
            <Clock className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{RECENT_SESSIONS.length}</p>
          <p className="mt-1 text-xs text-slate-400">21 mins total active speaking</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Practice Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">4 Days</p>
          <p className="mt-1 text-xs text-slate-400">Placement season mode active</p>
        </div>
      </div>

      {/* Main Content Split: Setup Studio (Left) + History (Right) */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Configure New Mock Interview */}
        <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 backdrop-blur-xl lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
              <SlidersHorizontal className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Configure New Mock Interview</h2>
              <p className="text-xs text-slate-400">
                Tailor the AI persona, question difficulty, and focus areas
              </p>
            </div>
          </div>

          {/* Role Preset Grid */}
          <div className="mt-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Select Role Track
            </label>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              {ROLE_PRESETS.map((preset) => {
                const active = selectedRole === preset.title;
                return (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-indigo-400/60 bg-indigo-500/15 shadow-md shadow-indigo-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{preset.title}</span>
                      <Briefcase
                        className={`h-4 w-4 ${active ? "text-indigo-400" : "text-slate-500"}`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{preset.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div className="mt-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              2. Interview Difficulty
            </label>
            <div className="mt-2.5 grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((level) => {
                const active = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? "border-purple-400/60 bg-gradient-to-r from-blue-600/30 to-purple-600/30 text-white"
                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-white"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* JD / Resume Summary */}
          <div className="mt-6">
            <label
              htmlFor="job-context"
              className="text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              3. Job Description or Resume Highlights (Optional)
            </label>
            <textarea
              id="job-context"
              rows={3}
              value={jobContext}
              onChange={(e) => setJobContext(e.target.value)}
              placeholder="Paste key skills, tech stack, or job description bullets..."
              className="mt-2.5 w-full rounded-2xl border border-white/10 bg-[#070918] px-4 py-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Sparkles className="h-4 w-4 text-purple-400" />
              Camera &amp; mic check happens inside the studio
            </div>
            <button
              type="button"
              onClick={handleStartInterview}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              Enter Live Studio
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Recent Interview Sessions */}
        <section className="rounded-3xl border border-white/10 bg-slate-900/65 p-6 backdrop-blur-xl lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Recent Sessions</h2>
              <p className="text-xs text-slate-400">Click any session to inspect its scorecard</p>
            </div>
            <Link
              href="/feedback"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Latest Report &rarr;
            </Link>
          </div>

          <div className="mt-5 flex flex-col gap-3.5">
            {RECENT_SESSIONS.map((session) => (
              <Link
                key={session.id}
                href="/feedback"
                className="group rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-all hover:border-indigo-400/40 hover:bg-white/[0.05]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300">
                      {session.role}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {session.difficulty} &bull; {session.dateLabel}
                    </p>
                  </div>
                  <span className="rounded-xl bg-indigo-500/15 px-2.5 py-1 text-sm font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                    {session.overallScore}%
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    {session.durationLabel}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-blue-400" />
                    Eye Contact: {session.eyeContactAvg}%
                  </span>
                  <span className="font-medium text-indigo-400 transition-transform group-hover:translate-x-0.5">
                    View Report &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Tip Card */}
          <div className="mt-5 rounded-2xl border border-purple-500/25 bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-4">
            <p className="text-xs font-semibold text-purple-200">Pro Tip for Hackathon Demo</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Use headphones in the Live Studio so the AI&apos;s voice never triggers false mic
              interruptions while showcasing real-time conversation.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}