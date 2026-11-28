import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { FeedbackReport, TranscriptEntry } from "@/types/interview";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(":").map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 60;
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const role = String(body.role || "Software Engineer Intern");
    const difficulty = body.difficulty || "Placement Round";
    const duration = String(body.duration || "01:00");
    const transcript: TranscriptEntry[] = Array.isArray(body.transcript)
      ? body.transcript
      : [];
    const visionTimeline: Array<{
      minute: string;
      eyeContact: number;
      confidence: number;
    }> = Array.isArray(body.visionTimeline) ? body.visionTimeline : [];
    const nudgesTriggered = Array.isArray(body.nudgesTriggered)
      ? body.nudgesTriggered
      : [];

    // Compute real delivery stats from transcript & MediaPipe timeline
    const userText = transcript
      .filter((t) => t.speaker === "user")
      .map((t) => t.text)
      .join(" ");
    const wordCount = userText.trim().split(/\s+/).filter(Boolean).length;
    const totalSec = Math.max(15, parseDurationToSeconds(duration));
    const avgWpm = wordCount > 0 ? Math.round((wordCount / totalSec) * 60) : 120;

    const fillerMatches = userText.match(/\b(um|uh|uhh|like|basically|actually|you know)\b/gi);
    const fillerWords = fillerMatches ? fillerMatches.length : 0;

    const avgEyeContact =
      visionTimeline.length > 0
        ? Math.round(
            visionTimeline.reduce((sum, pt) => sum + pt.eyeContact, 0) /
              visionTimeline.length
          )
        : 80;

    const formattedTranscript =
      transcript.length > 0
        ? transcript
            .map((t) => `[${t.timestamp}] ${t.speaker === "ai" ? "Marcus (AI)" : "Candidate"}: ${t.text}`)
            .join("\n")
        : "Candidate joined briefly without extended dialogue.";

    const prompt = `
You are an expert technical interview evaluator. Analyze this mock interview and return a strict JSON evaluation.

Role: ${role}
Difficulty: ${difficulty}
Duration: ${duration}
Measured Avg Eye Contact: ${avgEyeContact}%
Measured Speaking Pace: ${avgWpm} WPM
Filler Words Detected: ${fillerWords}

Transcript:
${formattedTranscript}

Evaluate fairly based on what the candidate actually said. If the session was short (1-2 questions), evaluate those questions accurately without inventing extra questions.
Provide concrete, actionable rewrites for each answered question.
`.trim();

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            technicalClarity: { type: Type.INTEGER },
            communicationStructure: { type: Type.INTEGER },
            confidenceAndPresence: { type: Type.INTEGER },
            topStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            criticalImprovements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  duration: { type: Type.STRING },
                  tags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  whatWorked: { type: Type.STRING },
                  toImprove: { type: Type.STRING },
                  sampleRewrite: { type: Type.STRING },
                },
                required: [
                  "question",
                  "score",
                  "duration",
                  "tags",
                  "whatWorked",
                  "toImprove",
                  "sampleRewrite",
                ],
              },
            },
          },
          required: [
            "overallScore",
            "technicalClarity",
            "communicationStructure",
            "confidenceAndPresence",
            "topStrengths",
            "criticalImprovements",
            "questions",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    const safeTimeline =
      visionTimeline.length >= 2
        ? visionTimeline
        : [
            { minute: "0:00", eyeContact: avgEyeContact, confidence: avgEyeContact },
            { minute: duration, eyeContact: avgEyeContact, confidence: avgEyeContact },
          ];

    const report: FeedbackReport = {
      sessionId: `live-${Date.now()}`,
      role,
      difficulty,
      completedAt: "Generated from your live session",
      duration,
      overallScore: Math.min(100, Math.max(0, Number(parsed.overallScore || 78))),
      breakdown: {
        technicalClarity: Number(parsed.technicalClarity || 78),
        communicationStructure: Number(parsed.communicationStructure || 75),
        confidenceAndPresence: Number(parsed.confidenceAndPresence || avgEyeContact),
      },
      metrics: {
        avgEyeContact,
        avgWpm,
        fillerWords,
        questionsAnswered: Array.isArray(parsed.questions)
          ? parsed.questions.length
          : 1,
      },
      timeline: safeTimeline,
      topStrengths: Array.isArray(parsed.topStrengths)
        ? parsed.topStrengths
        : ["Completed live multimodal interview session."],
      criticalImprovements: Array.isArray(parsed.criticalImprovements)
        ? parsed.criticalImprovements
        : ["Provide more quantified impact in your project examples."],
      nudgesTriggered,
      questions: Array.isArray(parsed.questions)
        ? parsed.questions.map((q: Record<string, unknown>, i: number) => ({
            id: `q-${i + 1}`,
            question: String(q.question || `Question ${i + 1}`),
            score: Number(q.score || 75),
            duration: String(q.duration || "1m 30s"),
            tags: Array.isArray(q.tags) ? q.tags.map(String) : ["Evaluated"],
            whatWorked: String(q.whatWorked || ""),
            toImprove: String(q.toImprove || ""),
            sampleRewrite: String(q.sampleRewrite || ""),
          }))
        : [],
    };

    return NextResponse.json({ report });
  } catch (err) {
    console.error("Report generation failed:", err);
    return NextResponse.json(
      { error: "Failed to generate AI scorecard." },
      { status: 500 }
    );
  }
}