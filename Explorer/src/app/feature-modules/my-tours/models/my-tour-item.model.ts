import { Tour } from '../../tour-authoring/models/tour.model';
import { TourExecution } from '../../tour-execution/models/execution.model';

export interface MyTourItem {
  tour: Tour;
  execution?: TourExecution; 
  executions?: TourExecution[];
  hasSession: boolean;
}
