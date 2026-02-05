import { Component, EventEmitter, Input, Output } from '@angular/core';

export type CalendarView = 'month' | 'week' | 'day';

@Component({
  selector: 'app-calendar-header',
  templateUrl: './calendar-header.component.html',
  styleUrls: ['./calendar-header.component.css']
})
export class CalendarHeaderComponent {
  @Input() view!: CalendarView;
  @Input() date!: Date;
  @Input() hasWarnings: boolean = false;
  @Input() isOptimizing: boolean = false;
  @Input() isPremium: boolean = false;

  @Output() prev = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();
  @Output() today = new EventEmitter<void>();
  @Output() viewChange = new EventEmitter<CalendarView>();
  @Output() optimize = new EventEmitter<void>();
  @Output() generate = new EventEmitter<void>();

  get title(): string {
    if (this.view === 'month')
      return this.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

    if (this.view === 'week') {
      const start = new Date(this.date);
      start.setDate(this.date.getDate() - this.date.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return `${start.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} - ${end.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
    }

    return this.date.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  }
}
