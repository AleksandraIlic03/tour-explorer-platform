import { Duration } from './tour.model';
import { KeyPoint } from './key-point.model';

export interface CreateTourDto {
  authorId: number;
  name: string;
  description?: string;
  difficulty: string;
  tags: string[];
  price: number;

  durations: Duration[];
  keyPoints: KeyPoint[];
  requiredEquipmentIds: number[];
  thumbnailPath?: string;
}