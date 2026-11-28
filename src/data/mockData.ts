import {
  DifficultyLevel,
  FeedbackReport,
  SessionSummary,
  TranscriptEntry,
} from "@/types/interview";

export const ROLE_PRESETS: Array<{
  title: string;
  subtitle: string;
  defaultDifficulty: DifficultyLevel;
  sampleFocus: string;
}> = [
  {
    title: "Software Engineer Intern",
    subtitle: "DSA intuition, project deep-dives & teamwork",
    defaultDifficulty: "Placement Round",
    sampleFocus:
      "React, TypeScript, REST APIs, data structures, and debugging under pressure.",
  },
  {
    title: "Frontend Developer",
    subtitle: "Component architecture, performance & UX",
    defaultDifficulty: "Placement Round",
    sampleFocus:
      "Next.js App Router, state management, Core Web Vitals, and accessibility.",
  },
  {
    title: "Backend & Cloud Engineer",
    subtitle: "System design, databases & reliability",
    defaultDifficulty: "Senior / FAANG",
    sampleFocus:
      "API scaling, caching strategies, SQL vs NoSQL trade-offs, and error handling.",
  },
  {
    title: "Behavioral & HR Round",
    subtitle: "STAR storytelling, leadership & conflict resolution",
    defaultDifficulty: "Warmup",
    sampleFocus:
      "Ownership, handling tight deadlines, and communicating impact clearly.",
  },
];

export const RECENT_SESSIONS: SessionSummary[] = [
  {
    id: "sess-swe-01",
    role: "Software Engineer Intern",
    difficulty: "Placement Round",
    dateLabel: "Today, 2:15 PM",
    durationLabel: "6m 40s",
    overallScore: 84,
    eyeContactAvg: 82,
    status: "Completed",
  },
  {
    id: "sess-fe-02",
    role: "Frontend Developer",
    difficulty: "Senior / FAANG",
    dateLabel: "Yesterday",
    durationLabel: "9m 12s",
    overallScore: 76,
    eyeContactAvg: 74,
    status: "Completed",
  },
  {
    id: "sess-hr-03",
    role: "Behavioral & HR Round",
    difficulty: "Warmup",
    dateLabel: "3 days ago",
    durationLabel: "5m 05s",
    overallScore: 91,
    eyeContactAvg: 89,
    status: "Completed",
  },
];

export const INITIAL_TRANSCRIPT: TranscriptEntry[] = [
  {
    id: "t1",
    speaker: "ai",
    text: "Welcome! I am your InterviewCoach AI interviewer. Let's start with a quick introduction—tell me about a technical project you built recently and the toughest bug you solved in it.",
    timestamp: "00:04",
  },
  {
    id: "t2",
    speaker: "user",
    text: "Sure! Last semester I built a real-time campus bus tracker using Next.js and WebSockets. The hardest issue was stale GPS coordinates causing flickering pins on mobile.",
    timestamp: "00:18",
  },
  {
    id: "t3",
    speaker: "ai",
    text: "Great context. Walk me through the exact steps you took to diagnose and fix that flickering—and what measurable improvement you saw afterward.",
    timestamp: "00:31",
  },
];

export const MOCK_FEEDBACK_REPORT: FeedbackReport = {
  sessionId: "sess-swe-01",
  role: "Software Engineer Intern",
  difficulty: "Placement Round",
  completedAt: "Completed just now",
  duration: "6m 40s",
  overallScore: 84,
  breakdown: {
    technicalClarity: 87,
    communicationStructure: 79,
    confidenceAndPresence: 85,
  },
  metrics: {
    avgEyeContact: 82,
    avgWpm: 136,
    fillerWords: 5,
    questionsAnswered: 3,
  },
  timeline: [
    { minute: "0:00", eyeContact: 90, confidence: 86 },
    { minute: "1:00", eyeContact: 85, confidence: 84 },
    { minute: "2:00", eyeContact: 68, confidence: 75 },
    { minute: "3:00", eyeContact: 79, confidence: 81 },
    { minute: "4:00", eyeContact: 88, confidence: 88 },
    { minute: "5:00", eyeContact: 84, confidence: 87 },
    { minute: "6:00", eyeContact: 82, confidence: 86 },
  ],
  topStrengths: [
    "Strong problem-first framing when explaining architectural trade-offs.",
    "Steady, natural speaking pace (136 WPM) with minimal filler words.",
    "Quick recovery of camera eye contact after live coaching nudges.",
  ],
  criticalImprovements: [
    "Quantify outcomes in STAR answers (e.g., latency reduced by X%, users impacted).",
    "Maintain gaze on the webcam during 2-second thinking pauses instead of looking down.",
    "Keep initial project summaries under 45 seconds before diving into details.",
  ],
  nudgesTriggered: [
    {
      time: "01:48",
      label: "Gaze drifted downward during follow-up",
      category: "eye_contact",
    },
    {
      time: "03:12",
      label: "Add measurable Result to complete STAR",
      category: "structure",
    },
  ],
  questions: [
    {
      id: "q1",
      question:
        "Tell me about a challenging technical bug you resolved in a recent project.",
      score: 86,
      duration: "2m 10s",
      tags: ["STAR: Complete", "Clear Root Cause"],
      whatWorked:
        "You clearly isolated the WebSocket race condition and explained why debouncing alone was not enough.",
      toImprove:
        "Your Result felt rushed. Mention how many daily riders benefited or the exact drop in UI re-renders.",
      sampleRewrite:
        '"We traced the map flicker to out-of-order WebSocket packets. I added sequence IDs and client-side interpolation, which eliminated pin jumps and cut unnecessary React re-renders by 65% for 400+ daily campus riders."',
    },
    {
      id: "q2",
      question:
        "How would you handle API rate limits or sudden traffic spikes on your backend?",
      score: 81,
      duration: "2m 25s",
      tags: ["Good Intuition", "Needs Trade-off"],
      whatWorked:
        "Good mention of Redis caching and exponential backoff on the client side.",
      toImprove:
        "Compare token-bucket vs. sliding-window rate limiting and mention graceful 429 error UX.",
      sampleRewrite:
        '"I would place a Redis-backed sliding-window rate limiter at the API gateway, cache read-heavy endpoints with short TTLs, and return Retry-After headers so the client backs off gracefully."',
    },
    {
      id: "q3",
      question:
        "Describe a disagreement with a teammate and how you aligned on a solution.",
      score: 85,
      duration: "2m 05s",
      tags: ["Strong Ownership", "Empathetic Tone"],
      whatWorked:
        "Calm vocal delivery and focus on benchmarking both approaches rather than personal preference.",
      toImprove:
        "Explicitly state what you learned from your teammate's perspective at the end.",
      sampleRewrite:
        '"We disagreed on GraphQL vs. REST for a 48-hour build. I proposed a 20-minute spike of both; REST let us ship our core endpoints in 3 hours while adopting my teammate\'s typed schema idea for safety."',
    },
  ],
};