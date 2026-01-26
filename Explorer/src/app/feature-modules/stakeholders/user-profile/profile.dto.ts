import { TouristStatisticsDto } from "../models/dtos/tourist-statistics.dto";
import { AuthorStatisticsDto } from "../models/dtos/author-statistics.dto";
import { Streak } from "../models/streak.model";

export interface ProfileDto {
  id: number;
  username: string;
  name: string;
  surname: string;
  email: string;
  biography: string;  // Required na backendu, prazan string ako nema vrednost
  motto: string;      // Required na backendu, prazan string ako nema vrednost
  profileImagePath?: string | null; // Now stores file path instead of base64
  profileImageBase64?: string | null; // Kept for backward compatibility
  statistics?: TouristStatisticsDto;
  authorStatistics?: AuthorStatisticsDto;
  level: number;
  experiencePoints: number;
  xpForNextLevel: number;
  canCreateChallenges: boolean;
  streak?: Streak;
}
