import { Planner } from './planner.model';

export interface OptimizationResult {
  success: boolean;
  planner: Planner;
  unresolvedWarnings: string[];
  actionsPerformed: OptimizationAction[];
}

export interface OptimizationAction {
  actionType: 'Shifted' | 'Extended' | 'MovedToDay';
  blockId: number;
  description: string;
}
