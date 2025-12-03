export interface TourExecution {
  id: number;
  tourId: number;
  userId: number;
  status: 'Active' | 'Completed' | 'Abandoned' | string;
  currentKeyPoint: number;
  lastActivity?: string | null;
  startTime?: string;
  endTime?: string | null;
  completedKeyPoints?: { keyPointId: number; completedAt: string }[];
}
