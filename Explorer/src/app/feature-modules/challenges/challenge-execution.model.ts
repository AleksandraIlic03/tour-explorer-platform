export interface ChallengeExecution {
  id: number;
  challengeId: number;
  touristId: number;
  status: string;
  startedAt: string;
  completedAt: string | null;
  abandonedAt: string | null;
}
