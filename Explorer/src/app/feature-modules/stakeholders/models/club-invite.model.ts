export interface ClubInvite {
  id: number;
  clubId: number;
  touristUsername: string;
  createdAt: Date;
}

export interface AvailableTourist {
  id: number;
  username: string;
  name: string;
  surname: string;
}
