import { Badge } from './badge.model';

export interface UserBadge {
  badgeId: number;
  userId: number;
  awardedAt: Date;
  badge?: Badge;
}
