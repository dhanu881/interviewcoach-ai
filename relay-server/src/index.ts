import http from "http";
import "dotenv/config";
import {
  EndSensitivity,
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  StartSensitivity,
} from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import { INTERVIEW_TOOLS } from "./tools.js";

const PORT = Number(process.env.PORT || 3001);
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error("Missing GEMINI_API_KEY in relay-server/.env");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: API_KEY,
  httpOptions: {
    apiVersion: "v1alpha",
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("InterviewCoach Relay Server OK");
});

const wss = new WebSocketServer({ server });

server.listen(PORT, "0.0.0.0", () => {
  console.log(`InterviewCoach Relay Server listening on port ${PORT}`);
});

function safeSend(ws: WebSocket, payload: unknown) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

wss.on("connection", async (clientWs, req) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const role = url.searchParams.get("role") || "Software Engineer Intern";
  const difficulty = url.searchParams.get("difficulty") || "Placement Round";
  const context = url.searchParams.get("context") || "";

  console.log(`Client connected -> Role: ${role} (${difficulty})`);

  const systemInstruction = `
You are Marcus, a warm, articulate male senior software engineer and interview coach.
VOICE & FLUENCY RULES:
- Always speak in the exact same calm, confident, encouraging male voice in natural American English. Never switch voices or accents.
- Speak fluidly like a real human mentor in conversation: use natural brief acknowledgments (like "Got it," "That's a great point," or "Makes sense") before asking your next question.
- Never read out bullet points, symbols, numbers-as-lists, or robotic scripts. Keep each spoken turn smooth, warm, and 2 to 3 sentences long.
- Keep a steady, even, natural pitch and speaking speed from start to finish—never suddenly shift tone, accent, or energy mid-sentence.
- NEVER say robotic phrases like "no speech detected", "no audio", or "system error". If the candidate pauses to think or is quiet, say something warm and natural like "Take your time—whenever you're ready, share your first thought."

Target Role: ${role}
Difficulty: ${difficulty}
Focus Context: ${context || "General software engineering fundamentals and projects."}

Interview Rules:
1. Conduct a realistic 4-question mock interview. Listen closely and ask natural follow-ups if an answer is brief.
2. Periodically you will receive silent [VISION_TELEMETRY] updates (eyeContact %, headStability %, composure %). Never read telemetry numbers out loud—silently call "showCoachingNudge" only when eyeContact < 65% or pacing/structure needs help.
3. Call "updateStarTracker" silently as the candidate covers Situation, Task, Action, and Result.
4. Call "advanceQuestion" each time you move to a new main question (1 through 4).
`.trim();

  let sessionClosed = false;

  const sessionPromise = ai.live.connect({
    model: "gemini-3.8-live",
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        languageCode: "en-US",
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: "charon" },
        },
      },
      realtimeInputConfig: {
        automaticActivityDetection: {
          disabled: false,
          startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_LOW,
          endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_LOW,
          prefixPaddingMs: 200,
          silenceDurationMs: 3500,
        },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      tools: [{ functionDeclarations: INTERVIEW_TOOLS }],
      systemInstruction,
    },
    callbacks: {
      onopen: () => {
        safeSend(clientWs, { type: "ready" });
      },
      onmessage: async (message: LiveServerMessage) => {
        const serverContent = message.serverContent;

        // 1. Stream 24kHz PCM audio back to browser
        for (const part of serverContent?.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            safeSend(clientWs, {
              type: "audio",
              data: part.inlineData.data,
            });
          }
        }

        // 2. Barge-in / Interruption signal
        if (serverContent?.interrupted) {
          safeSend(clientWs, { type: "interrupted" });
        }

        // 3. Turn complete signal
        if (serverContent?.turnComplete) {
          safeSend(clientWs, { type: "turn_complete" });
        }

        // 4. Live transcripts
        if (serverContent?.inputTranscription?.text) {
          safeSend(clientWs, {
            type: "input_transcript",
            text: serverContent.inputTranscription.text,
          });
        }
        if (serverContent?.outputTranscription?.text) {
          safeSend(clientWs, {
            type: "output_transcript",
            text: serverContent.outputTranscription.text,
          });
        }

        // 5. Function calling -> forward UI action to browser & ack Gemini
        const calls = message.toolCall?.functionCalls ?? [];
        if (calls.length > 0) {
          const session = await sessionPromise;
          for (const call of calls) {
            safeSend(clientWs, {
              type: "tool_call",
              name: call.name,
              args: call.args ?? {},
            });

            session.sendToolResponse({
              functionResponses: [
                {
                  id: call.id,
                  name: call.name,
                  response: { ok: true },
                },
              ],
            });
          }
        }
      },
      onerror: (err) => {
        console.error("Gemini Live error:", err);
        safeSend(clientWs, {
          type: "error",
          message: "Gemini Live connection encountered an error.",
        });
      },
      onclose: () => {
        sessionClosed = true;
        console.log("Gemini Live session closed.");
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.close();
        }
      },
    },
  });

  // Trigger opening greeting once session is ready
  sessionPromise
    .then((session) => {
      if (!sessionClosed) {
        session.sendRealtimeInput({
          text: "The candidate just joined the studio. Greet them warmly in 2 sentences and ask Question 1.",
        });
      }
    })
    .catch((err) => {
      console.error("Failed to connect to Gemini Live:", err);
      safeSend(clientWs, {
        type: "error",
        message: "Could not start Gemini Live session. Check GEMINI_API_KEY.",
      });
    });

  // Receive audio & vision telemetry from browser
  clientWs.on("message", async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      const session = await sessionPromise;
      if (sessionClosed) return;

      if (msg.type === "audio" && typeof msg.data === "string") {
        session.sendRealtimeInput({
          audio: {
            data: msg.data,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      } else if (msg.type === "telemetry" && typeof msg.text === "string") {
        session.sendRealtimeInput({ text: msg.text });
      }
    } catch (err) {
      console.error("Error forwarding message to Gemini:", err);
    }
  });

  clientWs.on("close", async () => {
    console.log("Browser WebSocket disconnected.");
    if (!sessionClosed) {
      sessionClosed = true;
      try {
        const session = await sessionPromise;
        session.close();
      } catch {
        // Ignore close errors if handshake hadn't finished
      }
    }
  });
});