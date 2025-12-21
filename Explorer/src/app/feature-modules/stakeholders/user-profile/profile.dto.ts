import { TouristStatisticsDto } from "../dtos/tourist-statistics.dto";

export interface ProfileDto {
  id: number;
  name: string;
  surname: string;
  email: string;
  biography: string;  // Required na backendu, prazan string ako nema vrednost
  motto: string;      // Required na backendu, prazan string ako nema vrednost
  profileImageBase64?: string | null;
  statistics?: TouristStatisticsDto;
}