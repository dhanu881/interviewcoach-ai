import type { NormalizedLandmark, Category } from "@mediapipe/tasks-vision";

export interface RawVisionFrame {
  eyeContact: number;
  headStability: number;
  composure: number;
  faceDetected: boolean;
}

function getBlendshapeScore(
  categories: Category[] | undefined,
  name: string
): number {
  if (!categories) return 0;
  const found = categories.find((c) => c.categoryName === name);
  return found ? found.score : 0;
}

export function computeVisionMetrics(
  landmarks: NormalizedLandmark[] | undefined,
  blendshapes: Category[] | undefined,
  prevNose: { x: number; y: number } | null
): {
  metrics: RawVisionFrame;
  nextNose: { x: number; y: number } | null;
} {
  if (!landmarks || landmarks.length < 468) {
    return {
      metrics: {
        eyeContact: 0,
        headStability: 0,
        composure: 0,
        faceDetected: false,
      },
      nextNose: null,
    };
  }

  // Key face landmarks
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const forehead = landmarks[10];
  const chin = landmarks[152];

  // 1. Head Yaw & Pitch Centering
  const faceWidth = Math.max(0.05, Math.abs(rightCheek.x - leftCheek.x));
  const yawRatio = (nose.x - leftCheek.x) / faceWidth; // ~0.5 when centered
  const yawOffset = Math.abs(yawRatio - 0.5);

  const faceHeight = Math.max(0.05, Math.abs(chin.y - forehead.y));
  const pitchRatio = (nose.y - forehead.y) / faceHeight; // ~0.57 when level
  const pitchOffset = Math.abs(pitchRatio - 0.57);

  const headAlignmentScore = Math.max(
    0,
    100 - yawOffset * 260 - pitchOffset * 220
  );

  // 2. Eye Gaze Penalty from MediaPipe Blendshapes
  const lookAway =
    getBlendshapeScore(blendshapes, "eyeLookDownLeft") +
    getBlendshapeScore(blendshapes, "eyeLookDownRight") +
    getBlendshapeScore(blendshapes, "eyeLookUpLeft") +
    getBlendshapeScore(blendshapes, "eyeLookUpRight") +
    getBlendshapeScore(blendshapes, "eyeLookInLeft") +
    getBlendshapeScore(blendshapes, "eyeLookOutLeft") +
    getBlendshapeScore(blendshapes, "eyeLookInRight") +
    getBlendshapeScore(blendshapes, "eyeLookOutRight");

  const gazePenalty = Math.min(55, lookAway * 26);
  const eyeContact = Math.round(
    Math.min(99, Math.max(15, headAlignmentScore - gazePenalty))
  );

  // 3. Head Stability (movement delta since last frame)
  let headStability = 94;
  if (prevNose) {
    const dx = nose.x - prevNose.x;
    const dy = nose.y - prevNose.y;
    const movement = Math.sqrt(dx * dx + dy * dy);
    headStability = Math.round(Math.min(99, Math.max(40, 100 - movement * 1400)));
  }

  // 4. Facial Composure (calmness + approachability)
  const smile =
    (getBlendshapeScore(blendshapes, "mouthSmileLeft") +
      getBlendshapeScore(blendshapes, "mouthSmileRight")) /
    2;
  const browTension =
    (getBlendshapeScore(blendshapes, "browDownLeft") +
      getBlendshapeScore(blendshapes, "browDownRight")) /
    2;

  const composure = Math.round(
    Math.min(
      99,
      Math.max(45, 78 + smile * 22 - browTension * 28 + (headStability - 80) * 0.2)
    )
  );

  return {
    metrics: {
      eyeContact,
      headStability,
      composure,
      faceDetected: true,
    },
    nextNose: { x: nose.x, y: nose.y },
  };
}