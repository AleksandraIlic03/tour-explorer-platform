
import { KeypointInfo } from './keypoint-info.model';

export interface CheckProximityResult {
  isNearKeyPoint: boolean;
  completedKeyPointId?: number | null;
  completedAt?: string | null;
  unlockedSecret?: boolean;
  secretText?: string | null;
  percentCompleted?: number;
  lastActivity?: string;
  nextKeyPoint?: KeypointInfo | null;
}
