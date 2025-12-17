export interface TourExecution {
  id: number;
  tourId: number;
  userId: number;
  status: 'Active' | 'Completed' | 'Abandoned' | string;
  percentCompleted: number;
  currentKeyPoint: number;
  lastActivity?: string | null;
  startTime?: string;
  endTime?: string | null;
  completedKeyPoints?: { keyPointId: number; completedAt: string }[];
  tourName?: string;
  tourDescription?: string;
  tags?: string[];
}
