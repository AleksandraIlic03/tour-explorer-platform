import { Component, OnInit } from '@angular/core';
import { PlannerDay } from '../../model/planner-day.model';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PlannerService } from '../../services/planner.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { PlannerTimeBlock } from '../../model/planner-time-block.model';
import { CalendarView } from '../calendar-header/calendar-header.component';
import { Planner } from '../../model/planner.model';
import { combineLatest } from 'rxjs';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { addMinutesToTime } from 'src/app/shared/utils/time';

@Component({
  selector: 'app-planner',
  templateUrl: './planner.component.html',
  styleUrls: ['./planner.component.css']
})
export class PlannerComponent implements OnInit {
  viewMode: 'month' | 'day' = 'month';
  selectedDate!: string;
  plannerDay!: PlannerDay;
  touristId: number;
  tours: Tour[];
  view: CalendarView = 'month';
  date = new Date();
  planner: Planner;

  constructor(private plannerService: PlannerService, private tourService: TourDisplayService, private authService: AuthService) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;
    this.loadPlanner();
  }

  private mapToursIntoPlanner(planner: Planner, tours: Tour[]): Planner {
    const tourMap = new Map<number, Tour>(tours.filter(t => t.id != null).map(t => [t.id!, t]));
    return { ...planner, days: planner.days.map(day => ({ ...day, timeBlocks: day.timeBlocks.map(block => ({ ...block, tour: tourMap.get(block.tourId) })) })) };
  }

  loadPlanner(): void {
    combineLatest([
      this.tourService.getPurchasedTours(this.touristId),
      this.plannerService.getPlanner(this.touristId)
    ]).subscribe({
      next: ([tours, planner]) => {
        this.tours = tours;
        this.planner = this.mapToursIntoPlanner(planner, tours);
      }
    });
  }

  get connectedLists(): string[] {
    return ['remove-area', ...this.planner.days.map(d => 'day-' + d.date)];
  }

  onAddDrop(event: { prevContainer: string, date: string, tour: Tour, block: PlannerTimeBlock }) {
    let start, end;
    const duration = event.tour.durations ? event.tour.durations[0].durationMinutes : 0;

    if(event.block.endTime == '') {
      start = event.block.startTime == '' ? "00:00:00" : event.block.startTime;
      end = addMinutesToTime(start, duration);
    }
    else {
      start = event.block.startTime;
      end = event.block.endTime;
    }

    if(event.prevContainer == 'day-' + event.date) return
    if(event.prevContainer != 'tourList') this.plannerService.removeBlock(this.touristId, event.prevContainer.replace('day-', ""), event.block.id).subscribe();

    this.plannerService.addBlock(this.touristId, event.date, { tourId: event.tour.id ?? 0, startTime: start, endTime: end, duration: duration }).subscribe(() => this.loadPlanner());
  }

  onRemoveDrop(event: CdkDragDrop<any>) {
    const block = event.item.data;
    if (!block?.id || event.previousContainer.id == 'tourList') return;

    const date = event.previousContainer.id.replace('day-', "");
    this.plannerService.removeBlock(this.touristId, date, block.id).subscribe(() => this.loadPlanner());
  }

  onRescheduleDrop(data: { block: PlannerTimeBlock, date: string }) {
    if (!data.block.id) return;
    this.plannerService.rescheduleBlock(this.touristId, data.date, data.block.id, { startTime: data.block.startTime, endTime: data.block.endTime }).subscribe(() => this.loadPlanner());
  }

  setView(view: CalendarView) {
    this.view = view;
  }

  today() {
    this.date = new Date();
  }

  prev() {
    const d = new Date(this.date);
    if (this.view === 'month') d.setMonth(d.getMonth() - 1);
    else if (this.view === 'week') d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    this.date = d;
  }

  next() {
    const d = new Date(this.date);
    if (this.view === 'month') d.setMonth(d.getMonth() + 1);
    else if (this.view === 'week') d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    this.date = d;
  }
}
