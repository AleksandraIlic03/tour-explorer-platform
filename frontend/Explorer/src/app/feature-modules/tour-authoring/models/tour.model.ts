import { KeyPoint } from "./key-point.model";

export type TourStatus = "Draft" | "Published" | "Archived";
export type TourDifficulty = "Easy" | "Medium" | "Hard";
export type TransportType = "Walking" | "Bicycle" | "Car";

export interface Duration {
    transportType: TransportType;
    durationMinutes: number;
}

export interface Tour {
    id?: number;
    authorId: number;
    name: string;
    description: string;
    difficulty: TourDifficulty;
    tags: string[];
    price: number;
    status: TourStatus;
    durations?: Duration[];
    keyPoints?: KeyPoint[];
    requiredEquipmentIds?: number[];
    thumbnailPath?: string;
    isSponsored?: boolean;
}