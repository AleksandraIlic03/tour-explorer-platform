export interface ReviewEdit {
  id?: number;        // postoji samo ako je edit
  tourId: number;
  userId: number;
  rating: number;     // 1-5
  comment: string;
}