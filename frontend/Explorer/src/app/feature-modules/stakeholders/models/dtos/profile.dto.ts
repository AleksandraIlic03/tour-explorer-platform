import { TouristStatisticsDto } from "../dtos/tourist-statistics.dto";
import { AuthorStatisticsDto } from "../dtos/author-statistics.dto";

export interface ProfileDto {
  id: number;
  name: string;
  surname: string;
  email: string;
  biography: string;  // Required na backendu, prazan string ako nema vrednost
  motto: string;      // Required na backendu, prazan string ako nema vrednost
  profileImagePath?: string | null; // Now stores file path instead of base64
  profileImageBase64?: string | null; // Kept for backward compatibility
  statistics?: TouristStatisticsDto;
  authorStatistics?: AuthorStatisticsDto;
}