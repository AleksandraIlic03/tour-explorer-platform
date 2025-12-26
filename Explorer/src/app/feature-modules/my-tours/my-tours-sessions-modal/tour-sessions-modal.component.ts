import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MyTourItem } from '../models/my-tour-item.model';
import { TourExecution } from '../../tour-execution/models/execution.model';

@Component({
  selector: 'app-tour-sessions-modal',
  templateUrl: './tour-sessions-modal.component.html',
  styleUrls: ['./tour-sessions-modal.component.css']
})
export class TourSessionsModalComponent {
  @Input() showModal: boolean = false;
  @Input() tourItem!: MyTourItem; 
  @Output() close = new EventEmitter<void>();
  @Output() continueTour = new EventEmitter<TourExecution>();
  @Output() startAgain = new EventEmitter<void>();
  sessionFilter: 'ALL' | 'ACTIVE' | 'COMPLETED' | 'ABANDONED' = 'ALL';

  getExecutions(): TourExecution[] {
    if (!this.tourItem || !this.tourItem.executions) return [];
    return this.tourItem.executions.filter(e => {
      switch (this.sessionFilter) {
        case 'ACTIVE': return e.status === 'Active';
        case 'COMPLETED': return e.status === 'Completed';
        case 'ABANDONED': return e.status === 'Abandoned';
        default: return true;
      }
    });
  }

  get hasActiveSession(): boolean {
    if (!this.tourItem || !this.tourItem.executions) return false;
    return this.tourItem.executions.some(e => e.status === 'Active');
  }

  onClose() {
    this.close.emit();
  }

  onContinue(execution: TourExecution) {
    this.continueTour.emit(execution);
  }

  onStartAgain() {
    this.startAgain.emit();
  }

  setFilter(filter: 'ALL' | 'ACTIVE' | 'COMPLETED' | 'ABANDONED') {
    this.sessionFilter = filter;
  }
}
