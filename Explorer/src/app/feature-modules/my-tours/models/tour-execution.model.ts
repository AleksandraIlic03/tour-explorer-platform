export interface TourExecution {
  id: number;              
  tourId: number;
  status: 'ACTIVE' | 'COMPLETED' | 'ABANDONED';
  percentCompleted: number;
  startTime: string;
  endTime?: string;
  tourName?: string;
  tourDescription?: string;
  tags?: string[];
}
