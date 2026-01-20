import { PlannerTimeBlock } from "./planner-time-block.model";

export interface PlannerDay {
  id: number;
  date: string;
  timeBlocks: PlannerTimeBlock[];
}