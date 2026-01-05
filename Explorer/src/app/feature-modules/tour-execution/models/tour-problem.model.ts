export enum ProblemCategory {
  Safety = 0,
  Navigation = 1,
  Content = 2,
  Accessibility = 3,
  Other = 4
}

export enum ProblemPriority {
  Low = 0,
  Medium = 1,
  High = 2,
  Critical = 3
}

export interface TourProblem {
  id?: number;
  tourId: number;
  tourName?: string;
  reporterId: number;
  reporterName?: string;
  authorName?: string; 
  category: ProblemCategory;
  priority: ProblemPriority;
  description: string;
  occurredAt: Date;
  createdAt?: Date;
  isResolved?: boolean;
  deadline?: Date;
  tourStatus: number | undefined;
}

export interface Comment {
  id: number;
  authorId: number;
  content: string;
  createdAt: string;
}

export interface CreateCommentDto {
  content: string;
}

