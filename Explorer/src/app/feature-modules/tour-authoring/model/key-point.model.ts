export interface Location {
    latitude: number;
    longitude: number;
}

export interface KeyPoint {
    id?: number;
    name: string;
    description: string;
    location: Location;
    image?: string | null;
    secret?: string | null;
    position: number;
}

export interface CreateKeyPointDto {
    name: string;
    description: string;
    location: Location;
    image?: string | null;
    secret?: string | null;
}

export interface ReorderKeyPointsDto {
    orderedKeyPointIds: number[];
}
