export interface Rating {
  id?: number;
  userId: number;
  username?: string;
  score: number; // 1-5
  comment?: string;
  createdAt?: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp - vreme poslednje izmene
}
