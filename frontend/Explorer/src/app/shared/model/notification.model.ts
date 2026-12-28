export interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  tourProblemId?: number;
  tourId?: number;
  clubId?: number;
  blogId?: number;
  actionUrl: string;
}
