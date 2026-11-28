export type DifficultyLevel = "Warmup" | "Placement Round" | "Senior / FAANG";

export type AiVoiceState = "listening" | "thinking" | "speaking";

export type NudgeCategory = "eye_contact" | "pacing" | "structure" | "posture";

export interface CoachingNudge {
  id: string;
  category: NudgeCategory;
  message: string;
  severity: "info" | "warn";
  timestampSec: number;
}

export interface StarProgress {
  situation: boolean;
  task: boolean;
  action: boolean;
  result: boolean;
}

export interface TranscriptEntry {
  id: string;
  speaker: "ai" | "user";
  text: string;
  timestamp: string;
}

export interface VisionMetrics {
  eyeContactPct: number;
  headStabilityPct: number;
  composurePct: number;
  speakingWpm: number;
}

export interface SessionSummary {
  id: string;
  role: string;
  difficulty: DifficultyLevel;
  dateLabel: string;
  durationLabel: string;
  overallScore: number;
  eyeContactAvg: number;
  status: "Completed";
}

export interface QuestionFeedbackItem {
  id: string;
  question: string;
  score: number;
  duration: string;
  tags: string[];
  whatWorked: string;
  toImprove: string;
  sampleRewrite: string;
}

export interface FeedbackReport {
  sessionId: string;
  role: string;
  difficulty: DifficultyLevel;
  completedAt: string;
  duration: string;
  overallScore: number;
  breakdown: {
    technicalClarity: number;
    communicationStructure: number;
    confidenceAndPresence: number;
  };
  metrics: {
    avgEyeContact: number;
    avgWpm: number;
    fillerWords: number;
    questionsAnswered: number;
  };
  timeline: Array<{
    minute: string;
    eyeContact: number;
    confidence: number;
  }>;
  topStrengths: string[];
  criticalImprovements: string[];
  nudgesTriggered: Array<{
    time: string;
    label: string;
    category: NudgeCategory;
  }>;
  questions: QuestionFeedbackItem[];
}