export interface TourSearchHistory {
  id?: number;
  touristId: number;
  latitude: number;
  longitude: number;
  distance: number;
  difficulty?: string | null;
  priceMin?: number | null;
  priceMax?: number | null;
  tags?: string[];
  sortBy?: string | null;
  searchDate?: string;
  name?: string;
}

