import { FacilityType } from "./facility-type.enum";

export interface Facility{
    id?: number;
    name: string;
    latitude: number;
    longitude: number;
    type: FacilityType;
}