export interface TourReview {
  id: number;
  tourId: number;
  userId: number;
  username: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
  updatedAt?: string;
}
