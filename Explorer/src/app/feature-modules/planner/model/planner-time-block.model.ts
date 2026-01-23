import { Tour } from "../../tour-authoring/models/tour.model";

export interface PlannerTimeBlock {
  id: number;
  tourId: number;
  tour?: Tour;
  startTime: string;
  endTime: string;
  duration: number;
  transportType?: 'Walking' | 'Bicycle' | 'Car';
  position: { x: number; y: number };
}