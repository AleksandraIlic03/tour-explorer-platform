// src/frontend/tour-display/models/TourDisplay.ts
import { ReviewEdit } from './review.model';

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface KeyPointDisplay {
  id: number;
  name: string;
  description: string;
  location: Location;
  imagePath?: string;
  position: number;
}

export interface TourReview {
  id: number;
  grade: number; // 1-5
  comment?: string;
  images: string[];
  reviewTime: string;
  progress: number;
  touristID: number;
  tourID: number;
  touristName: string | null;
}

export interface TourDisplay {
  id: number;
  authorId: number;
  author?: string;
  name: string;
  description?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  price: number;
  status: 'Published';
  publishedDate?: string;
  keyPoints: KeyPointDisplay[];
  averageRating?: number;
  reviews?: (TourReview | ReviewEdit)[];
  thumbnailPath?: string;
  isSponsored?: boolean;
}
