export interface Challenge {
  id?: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  experiencePoints: number;
  status: ChallengeStatus;
  type: ChallengeType;
}

export enum ChallengeStatus {
  Draft = 'Draft',
  Active = 'Active',
  Archived = 'Archived'
}

export enum ChallengeType {
  Social = 'Social',
  Location = 'Location',
  Misc = 'Misc'
}
