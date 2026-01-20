import { Tour } from "../../tour-authoring/models/tour.model";

export interface PlannerTimeBlock {
  id: number;
  tourId: number;
  tour?: Tour;
  startTime: string;
  endTime: string;
  duration: number;
  position: { x: number; y: number };
}