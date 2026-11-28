import { FunctionDeclaration, Type } from "@google/genai";

export const INTERVIEW_TOOLS: FunctionDeclaration[] = [
  {
    name: "showCoachingNudge",
    description:
      "Display a silent real-time coaching toast on the candidate's screen when eye contact drops, pacing is off, or answer structure needs guidance.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: "One of: eye_contact, pacing, structure, posture",
        },
        message: {
          type: Type.STRING,
          description: "Short, encouraging 1-sentence coaching tip (under 15 words).",
        },
        severity: {
          type: Type.STRING,
          description: "One of: info, warn",
        },
      },
      required: ["category", "message", "severity"],
    },
  },
  {
    name: "updateStarTracker",
    description:
      "Update which parts of the STAR (Situation, Task, Action, Result) framework the candidate has clearly covered in their current answer.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        situation: { type: Type.BOOLEAN },
        task: { type: Type.BOOLEAN },
        action: { type: Type.BOOLEAN },
        result: { type: Type.BOOLEAN },
      },
      required: ["situation", "task", "action", "result"],
    },
  },
  {
    name: "advanceQuestion",
    description:
      "Call this whenever you move to the next interview question so the UI counter updates.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        questionNumber: {
          type: Type.INTEGER,
          description: "Current question number (1 to 4).",
        },
        topic: {
          type: Type.STRING,
          description: "Short topic label for the question.",
        },
      },
      required: ["questionNumber", "topic"],
    },
  },
];