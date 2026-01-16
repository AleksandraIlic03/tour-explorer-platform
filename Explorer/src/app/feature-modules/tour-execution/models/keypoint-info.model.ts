
export interface KeypointInfo {
  id: number;
  name: string;
  description: string;
  location: { latitude: number; longitude: number };
  imagePath?: string;   
  secret?: string | null;
  position: number;
  unlocked?: boolean;
}

