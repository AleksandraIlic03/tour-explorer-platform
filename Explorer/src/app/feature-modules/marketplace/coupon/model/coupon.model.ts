export interface Coupon {
  id: number;
  code: string;
  percentage: number;
  expirationDate: string | null;
  authorId: number;
  tourId: number | null;
}
