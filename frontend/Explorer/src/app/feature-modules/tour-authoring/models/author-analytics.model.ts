export interface ToursByPrice {
  count: number;
  priceRange: string;
}

export interface TourReviewStatistics {
  count1: number;
  count2: number;
  count3: number;
  count4: number;
  count5: number;
  totalCount: number;
  averageGrade: number;
}

export interface TourReviewStatsItem {
    id: number;
    grade: number;
    comment: string;
    touristUsername: string;
    reviewTime: string;
    tourName: string;
}