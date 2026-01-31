import { PlannerTimeBlock } from "./planner-time-block.model";
import { PlannerWarning } from "./planner-warning.model";

export interface PlannerDay {
  id: number;
  date: string;
  timeBlocks: PlannerTimeBlock[];
  warnings?: PlannerWarning[];
}