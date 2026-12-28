export interface Challenge {
  id?: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  experiencePoints: number;
  status: ChallengeStatus;
  type: ChallengeType;
  requiredParticipants?: number;
  radiusInMeters?: number;
  imageUrl?: string;
  createdByTouristId?: number;
  endChallenge?: Date;
  dailyParticipantLimit?: number;
}

export enum ChallengeStatus {
  Draft = 'Draft',
  Active = 'Active',
  Archived = 'Archived',
  Pending = 'Pending'
}

export enum ChallengeType {
  Social = 'Social',
  Location = 'Location',
  Misc = 'Misc',
  TimeBased = 'TimeBased',
  Community = 'Community'
}
