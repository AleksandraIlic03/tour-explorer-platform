import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, QueryList, ViewChildren } from '@angular/core';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PlannerDay } from '../../model/planner-day.model';
import { PlannerTimeBlock } from '../../model/planner-time-block.model';
import { PlannerWarning } from '../../model/planner-warning.model';
import { SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-month-calendar',
  templateUrl: './month-calendar.component.html',
  styleUrls: ['./month-calendar.component.css'],
})
export class MonthCalendarComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() date!: Date;
  @Input() plannerDays: PlannerDay[] = [];
  @Output() tourDropped = new EventEmitter<{ prevContainer: string; date: string; tour: Tour; block: PlannerTimeBlock }>();

  @ViewChildren('pillArea') pillAreas!: QueryList<ElementRef<HTMLDivElement>>;
  maxPills: number;

  days: PlannerDay[] = [];

  constructor(private zone: NgZone) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['plannerDays'] || changes['date']) {
      this.buildMonth();
      this.loadDays();
    }
  }

  private buildMonth(): void {
    this.days = [];

    const year = this.date.getFullYear();
    const month = this.date.getMonth();

    const first = new Date(year, month, 1);
    const offset = first.getDay() === 0 ? 6 : first.getDay() - 1;
    const startDate = new Date(first);
    startDate.setDate(first.getDate() - offset);

    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      this.days.push({ id: 0, date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, timeBlocks: [] });
    }
  }

  private loadDays(): void {
    this.days = this.days.map(day => {
      const plannerDay = this.plannerDays.find(d => d.date === day.date);
      return plannerDay ? { ...plannerDay, timeBlocks: [...plannerDay.timeBlocks], warnings: [...(plannerDay.warnings ?? [])] } : day;
    });
  }

  onDrop(event: CdkDragDrop<PlannerDay>, day: PlannerDay) {
    const data = event.item.data;
    const prevContainer = event.previousContainer.id;
    const block = { id: 0, tourId: event.item.data.id, startTime: '', endTime: '', duration: 0, position: { x: 0, y: 0 } }

    if (prevContainer === 'tourList')
      this.tourDropped.emit({ prevContainer, date: day.date, tour: event.item.data, block: block });
    else
      this.tourDropped.emit({ prevContainer, date: day.date, tour: data.tour!, block: data });
  }

  getHiddenCount(day: PlannerDay): number {
    return Math.max(0, day.timeBlocks.length - 3);
  }

  private updateVisiblePills(): void {
    const first = this.pillAreas?.first;
    if (!first) return;

    const availableHeight = first.nativeElement.clientHeight - 40;
    const perPill = 24 + 4;

    this.maxPills = Math.max(0, Math.floor(availableHeight / perPill));
  }

  private resizeObserver!: ResizeObserver;

  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => this.zone.run(() => this.updateVisiblePills()));
    this.pillAreas.forEach(el => this.resizeObserver.observe(el.nativeElement));
    setTimeout(() => this.updateVisiblePills());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  isCurrentMonth(day: PlannerDay): boolean {
    const dayDate = new Date(day.date);
    return dayDate.getMonth() === this.date.getMonth() && dayDate.getFullYear() === this.date.getFullYear();
  }

  getWarnings(day: PlannerDay): PlannerWarning[] {
    const plannerDay = this.plannerDays.find(d => d.date === day.date);
    return plannerDay?.warnings || [];
  }

  getWarningMessage(day: PlannerDay): string {
    const warnings = this.getWarnings(day);

    const messageCounts = warnings.reduce((acc, w) => {
      acc[w.message] = (acc[w.message] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  
    return Object.entries(messageCounts)
      .map(([message, count]) => {
        const countText = count > 1 && message == "Planned duration is much shorter than recommended" ? ` (x${count})` : '';
        return `⚠ ${message}${countText}`;
      })
      .join('\n');
  }
}
