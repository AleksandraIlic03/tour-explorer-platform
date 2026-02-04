export interface TourCreationQuota {
  canCreate: boolean;
  remaining: number;
  limit?: number;
  resetAt?: Date;
}
