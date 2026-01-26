export interface Badge {
  badgeId: number;
  name: string;
  description: string;
  imagePath: string;
  role?: BadgeRole;
  rank?: BadgeRank;
}

export enum BadgeRole {
  Global = 0,
  Tourist = 1,
  Author = 2
}

export enum BadgeRank {
  Bronze = 0,
  Silver = 1,
  Gold = 2,
  Epic = 3
}
