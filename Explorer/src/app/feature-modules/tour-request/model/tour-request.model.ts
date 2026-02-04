export interface TourRequest {
  id?: number;
  touristId?: number;
  authorId: number;
  description: string;
  difficulty: string; 
  maxPrice: number;
  tags: string[];
  location: {
    latitude: number;
    longitude: number;
  };
  status?: string; 
  authorUsername?: string; 
}