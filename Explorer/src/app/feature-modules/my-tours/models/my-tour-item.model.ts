import { Tour } from "../../tour-authoring/model/tour.model";
import { TourExecution } from "../../tour-execution/model/execution.model";

export interface MyTourItem {
  tour: Tour;
  execution?: TourExecution; 
  executions?: TourExecution[];
  hasSession: boolean;
}
