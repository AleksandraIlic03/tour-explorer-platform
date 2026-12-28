export interface Location {
    latitude: number;
    longitude: number;
}

export interface KeyPoint {
    id?: number;
    name: string;
    description: string;
    location: Location;
    imagePath?: string | null; // Backend uses imagePath
    image?: string | null; // Frontend compatibility (deprecated)
    secret?: string | null;
    position: number;
}

export interface CreateKeyPointDto {
    name: string;
    description: string;
    location: Location;
    image?: string | null;
    secret?: string | null;
    tourLength?: number | null;
}

export interface ReorderKeyPointsDto {
    orderedKeyPointIds: number[];
    tourLength?: number | null;
}
