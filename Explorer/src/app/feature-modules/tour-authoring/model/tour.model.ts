import { KeyPoint } from "./key-point.model";

export type TourStatus = "Draft" | "Published" | "Archived";
export type TourDifficulty = "Easy" | "Medium" | "Hard";

export interface Tour {
    id?: number;
    authorId: number;
    name: string;
    description: string;
    difficulty: TourDifficulty;
    tags: string[];
    price: number;
    status: TourStatus;
    keyPoints?: KeyPoint[];
}