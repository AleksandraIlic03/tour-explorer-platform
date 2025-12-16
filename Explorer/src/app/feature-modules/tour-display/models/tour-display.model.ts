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
  image?: string;
  position: number;
}

export interface TourDisplay {
  id: number;
  authorId: number;
  name: string;
  description?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  price: number;
  status: 'Published';
  publishedDate?: string;
  keyPoints: KeyPointDisplay[];
  reviews?: ReviewEdit[];
}
