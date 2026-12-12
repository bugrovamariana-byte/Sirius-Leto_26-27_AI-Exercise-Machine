export interface Exercise {
  id: 'squats' | 'pushups' | 'plank';
  title: string;
  description: string;
  unit: 'reps' | 'seconds';
  defaultTarget: number;
}

export interface AnalyzeFrameRequest {
  exerciseId: 'squats' | 'pushups' | 'plank';
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>;
  timestamp: number;
}

export interface AnalyzeFrameResponse {
  repsCount: number;
  phase: 'up' | 'down' | 'hold';
  isCorrect: boolean;
  feedbackMessage: string;
  detectedError?: string;
}

export interface SaveWorkoutRequest {
  exerciseId: 'squats' | 'pushups' | 'plank';
  exerciseTitle: string;
  completedAmount: number;
  targetAmount: number;
  durationSeconds: number;
  errors: string[];
}

export interface WorkoutRecord extends SaveWorkoutRequest {
  id: string;
  date: string;
}
