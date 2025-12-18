
import { KeypointInfo } from './keypoint-info.model';

export interface StartExecutionResult {
  executionId: number;
  nextKeyPoint?: KeypointInfo | null;
  startTime: string; 
}
