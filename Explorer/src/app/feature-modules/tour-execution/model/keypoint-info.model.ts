
export interface KeypointInfo {
  id: number;
  name: string;
  description: string;
  location: { latitude: number; longitude: number };
  image?: string | null;  
  secret?: string | null;
  position: number;
  unlocked?: boolean;
}

