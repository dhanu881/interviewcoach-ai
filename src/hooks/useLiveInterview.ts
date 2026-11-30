"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { base64Pcm16ToFloat32, float32ToPcm16Base64 } from "@/lib/audioUtils";
import { AiVoiceState } from "@/types/interview";

export type LiveConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "error";

interface UseLiveInterviewOptions {
  micOn: boolean;
  onTranscript: (speaker: "ai" | "user", text: string) => void;
  onToolCall: (name: string, args: Record<string, unknown>) => void;
}

export function useLiveInterview({
  micOn,
  onTranscript,
  onToolCall,
}: UseLiveInterviewOptions) {
  const [status, setStatus] = useState<LiveConnectionStatus>("idle");
  const [aiState, setAiState] = useState<AiVoiceState>("listening");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const micOnRef = useRef(micOn);
  const onTranscriptRef = useRef(onTranscript);
  const onToolCallRef = useRef(onToolCall);

  useEffect(() => {
    micOnRef.current = micOn;
  }, [micOn]);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    onToolCallRef.current = onToolCall;
  }, [onToolCall]);

  const stopAllPlayback = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const playPcmChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const float32 = base64Pcm16ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const startAt =
      activeSourcesRef.current.size === 0 ||
      nextStartTimeRef.current < ctx.currentTime
        ? ctx.currentTime + 0.14
        : nextStartTimeRef.current;

    source.start(startAt);
    nextStartTimeRef.current = startAt + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    setAiState("speaking");

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setAiState("listening");
      }
    };
  }, []);

  const disconnect = useCallback(() => {
    stopAllPlayback();

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setStatus("idle");
    setAiState("listening");
  }, [stopAllPlayback]);

  const connect = useCallback(
    async (params: { role: string; difficulty: string; context?: string }) => {
      if (wsRef.current) {
        disconnect();
      }

      setStatus("connecting");
      setErrorMsg(null);

      try {
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        await outputCtx.resume();
        outputCtxRef.current = outputCtx;

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        await inputCtx.resume();
        inputCtxRef.current = inputCtx;

        const micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
        micStreamRef.current = micStream;

       const rawWsUrl =
          process.env.NEXT_PUBLIC_WS_URL?.trim() || "ws://localhost:3001";
        const baseWsUrl = rawWsUrl
          .replace(/^https:\/\//i, "wss://")
          .replace(/^http:\/\//i, "ws://")
          .replace(/\/+$/, "");
        const query = new URLSearchParams({
          role: params.role,
          difficulty: params.difficulty,
          context: params.context || "",
        });
        const ws = new WebSocket(`${baseWsUrl}?${query.toString()}`);
        wsRef.current = ws;

        ws.onopen = () => {
          setStatus("connected");

          const source = inputCtx.createMediaStreamSource(micStream);
          const processor = inputCtx.createScriptProcessor(2048, 1, 1);
          processorRef.current = processor;

          source.connect(processor);
          processor.connect(inputCtx.destination);

          processor.onaudioprocess = (event) => {
            if (!micOnRef.current || ws.readyState !== WebSocket.OPEN) return;
            const channelData = event.inputBuffer.getChannelData(0);
            const base64 = float32ToPcm16Base64(channelData);
            ws.send(JSON.stringify({ type: "audio", data: base64 }));
          };
        };

        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data);

          if (msg.type === "audio" && typeof msg.data === "string") {
            playPcmChunk(msg.data);
          } else if (msg.type === "interrupted") {
            stopAllPlayback();
            setAiState("listening");
          } else if (msg.type === "input_transcript" && msg.text) {
            onTranscriptRef.current("user", msg.text);
          } else if (msg.type === "output_transcript" && msg.text) {
            onTranscriptRef.current("ai", msg.text);
          } else if (msg.type === "tool_call" && msg.name) {
            onToolCallRef.current(msg.name, msg.args || {});
          } else if (msg.type === "error") {
            setErrorMsg(msg.message || "Live AI connection error.");
            setStatus("error");
          }
        };

       ws.onerror = () => {
          setErrorMsg(
            `Cannot reach relay-server at ${baseWsUrl}. Open its https:// URL once to wake Render, then retry.`
          );
          setStatus("error");
        };
        
        ws.onclose = () => {
          setStatus((prev) => (prev === "error" ? "error" : "idle"));
        };
      } catch (err) {
        console.error("Live audio setup failed:", err);
        setErrorMsg(
          "Microphone access or WebSocket failed. Allow mic permission and check relay-server."
        );
        setStatus("error");
        disconnect();
      }
    },
    [disconnect, playPcmChunk, stopAllPlayback]
  );

  const sendVisionTelemetry = useCallback((text: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "telemetry", text }));
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    status,
    aiState,
    errorMsg,
    connect,
    disconnect,
    sendVisionTelemetry,
  };
}