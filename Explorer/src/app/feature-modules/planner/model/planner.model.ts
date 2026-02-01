import { PlannerDay } from "./planner-day.model";

export interface Planner {
  id: number;
  touristId: number;
  days: PlannerDay[];
}