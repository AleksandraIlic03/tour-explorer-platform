import { Component, OnInit } from '@angular/core';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PlannerService } from '../../services/planner.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { PlannerTimeBlock } from '../../model/planner-time-block.model';
import { CalendarView } from '../calendar-header/calendar-header.component';
import { Planner } from '../../model/planner.model';
import { catchError, combineLatest, concatMap, EMPTY, Subject, tap, finalize, of, forkJoin } from 'rxjs';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { addMinutesToTime } from 'src/app/shared/utils/time';
import { PlannerDay } from '../../model/planner-day.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'app-planner',
  templateUrl: './planner.component.html',
  styleUrls: ['./planner.component.css']
})
export class PlannerComponent implements OnInit {
  viewMode: 'month' | 'day' = 'month';
  touristId: number;
  tours: Tour[];
  view: CalendarView = 'month';
  date = new Date();
  planner: Planner;
  selectedTabIndex: number = 0;
  showMonth = true; 

  transportType: 'Walking' | 'Bicycle' | 'Car' = 'Walking';
  isOptimizing = false;
  private blockById = new Map<number, PlannerTimeBlock>();
  private plannerSnapshot?: Planner;

  private addAction$ = new Subject<{date: string, tourId: number, start: string, end: string, duration: number}>();
  private removeAction$ = new Subject<{date: string, blockId: number}>();
  private moveAction$ = new Subject<{date: string, tourId: number, start: string, end: string, duration: number, prevDate: string, blockId: number}>();
  private rescheduleAction$ = new Subject<{date: string, blockId: number, start: string, end: string}>();

  constructor(private plannerService: PlannerService, private tourService: TourDisplayService, private authService: AuthService, private toastService: ToastService) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;

    this.addAction$.pipe(
      concatMap(data =>
        this.plannerService.addBlock(this.touristId, data.date, { 
          tourId: data.tourId, 
          startTime: data.start, 
          endTime: data.end, 
          duration: data.duration, 
          transportType: this.transportType 
        }).pipe(
          catchError((error) => {
            this.restoreSnapshot();
            const errorMessage = error.error?.message || error.error || 'Failed to add tour to planner';
            this.toastService.error(errorMessage);
            return EMPTY;
          }),
          finalize(() => this.loadPlanner())
        )
      )
    ).subscribe({
      next: (updatedDay) => {
        if (!updatedDay) return;
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(updatedDay);
        this.toastService.success('Tour added successfully');
      }
    });
  
    this.removeAction$.pipe(
      concatMap(data => {
        this.createSnapshot();
        return this.plannerService.removeBlock(this.touristId, data.date, data.blockId).pipe(
          catchError((error) => {
              this.restoreSnapshot(); 
              const errorMessage = error.error?.message || error.error || 'Failed to remove tour';
              this.toastService.error(errorMessage);
             return EMPTY;
           }),
          finalize(() => this.loadPlanner())
        )
       })
    ).subscribe({
      next: (updatedDay) => {
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(updatedDay);
        this.toastService.success('Tour removed successfully');
      }
    });

    this.moveAction$.pipe(
      concatMap(data => {
        this.createSnapshot();
        return this.plannerService.addBlock(this.touristId, data.date, { 
          tourId: data.tourId, 
          startTime: data.start, 
          endTime: data.end, 
          duration: data.duration, 
          transportType: this.transportType
         }).pipe(
          concatMap((addedDay) => 
            this.plannerService.removeBlock(this.touristId, data.prevDate, data.blockId).pipe(concatMap(() => of(addedDay)))
          ),
          catchError((error) => {
            this.restoreSnapshot();
            const errorMessage = error.error?.message || error.error || 'Failed to move tour';
            this.toastService.error(errorMessage);
        
            return EMPTY;
           }),
          finalize(() => this.loadPlanner())
        )
      })
    ).subscribe({
      next: (updatedDay) => {
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(updatedDay);
        this.loadPlanner();
        this.toastService.success('Tour moved successfully');
      }
    });
    
    this.rescheduleAction$.pipe(
      concatMap(data => {
        this.createSnapshot();
        return this.plannerService.rescheduleBlock(this.touristId, data.date, data.blockId, { 
          startTime: data.start, 
          endTime: data.end, 
          transportType: this.blockById.get(data.blockId)?.transportType ?? this.transportType 
        }).pipe(
          catchError((error) => {
            this.restoreSnapshot();
            const errorMessage = error.error?.message || error.error || 'Failed to reschedule tour';
            this.toastService.error(errorMessage);
            return EMPTY;
          }),
          finalize(() => this.loadPlanner())
        )
      })
    ).subscribe({
      next: (updatedDay) => {
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(updatedDay);
      }
    });

    this.loadPlanner();
  }

  private updateDayInPlanner(updatedDay: PlannerDay): void {
    
    if (!this.planner) {
      return;
    }

    const dayIndex = this.planner.days.findIndex(d => d.date === updatedDay.date);
    
    if (dayIndex >= 0) {
      const tourMap = new Map<number, Tour>(this.tours.filter(t => t.id != null).map(t => [t.id!, t]));
      const mappedDay = {
        ...updatedDay,
        warnings: updatedDay.warnings ?? [],
        timeBlocks: updatedDay.timeBlocks.map(block => ({
          ...block,
          tour: tourMap.get(block.tourId)
        }))
      };
      
      this.planner.days[dayIndex] = mappedDay;
      
      this.planner = {
         ...this.planner,
         days: [...this.planner.days]
      };
      
      mappedDay.timeBlocks.forEach(b => this.blockById.set(b.id, b));
    } else {
      const tourMap = new Map<number, Tour>(this.tours.filter(t => t.id != null).map(t => [t.id!, t]));
      const mappedDay = {
        ...updatedDay,
        warnings: updatedDay.warnings ?? [],
        timeBlocks: updatedDay.timeBlocks.map(block => ({
          ...block,
          tour: tourMap.get(block.tourId)
        }))
      };
      
      this.planner.days.push(mappedDay);
      this.planner.days = [...this.planner.days];
      
      mappedDay.timeBlocks.forEach(b => this.blockById.set(b.id, b));
    }
    this.refreshMonth();
  }

  private mapToursIntoPlanner(planner: Planner, tours: Tour[]): Planner {
    const tourMap = new Map<number, Tour>(tours.filter(t => t.id != null).map(t => [t.id!, t]));
    return { 
      ...planner, 
      days: planner.days.map(day => ({ 
        ...day,  
        warnings: day.warnings ?? [], 
        timeBlocks: day.timeBlocks.map(block => ({ 
          ...block, 
          tour: tourMap.get(block.tourId) 
        })) 
      })) 
    };
  }

  loadPlanner(): void {
    const warningsCache = new Map<string, any[]>();
    if (this.planner?.days) {
      this.planner.days.forEach(day => {
        if (day.warnings && day.warnings.length > 0) {
          warningsCache.set(day.date, day.warnings);
        }
      });
    }
    combineLatest([
      this.tourService.getPurchasedTours(this.touristId),
      this.plannerService.getPlanner(this.touristId)
    ]).subscribe({
      next: ([tours, planner]) => {
        
        this.tours = tours;
        this.planner = this.mapToursIntoPlanner(planner, tours);

        this.planner.days.forEach(day => {
          const cachedWarnings = warningsCache.get(day.date);
          if (cachedWarnings) {
            day.warnings = cachedWarnings;
          }
        });

        this.blockById.clear();
        this.planner.days.forEach(d => d.timeBlocks.forEach(b => this.blockById.set(b.id, b)));
      }
    });
  }

  get connectedLists(): string[] {
    return ['remove-area', ...this.planner.days.map(d => 'day-' + d.date)];
  }

  onAddDrop(event: { prevContainer: string, date: string, tour: Tour, block: PlannerTimeBlock }) {
    this.createSnapshot();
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

    if(event.prevContainer == 'day-' + event.date) return;
    
    if(event.prevContainer != 'tourList')
      this.moveAction$.next({ date: event.date, tourId: event.tour.id ?? 0, start, end, duration, blockId: event.block.id, prevDate: event.prevContainer.replace('day-', "") })
    else
      this.addAction$.next({ date: event.date, tourId: event.tour.id ?? 0, start, end, duration });
  }

  onRemoveDrop(event: CdkDragDrop<any>) {
    const block = event.item.data;
    if (!block?.id || event.previousContainer.id == 'tourList') return;

    const date = event.previousContainer.id.replace('day-', "");
    this.removeAction$.next({ date: date, blockId: block.id });
  }

  onRescheduleDrop(data: { block: PlannerTimeBlock, date: string }) {
    if (!data.block.id) return;
    this.rescheduleAction$.next({ date: data.date, blockId: data.block.id, start: data.block.startTime, end: data.block.endTime })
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

  setTransport(type: 'Walking' | 'Bicycle' | 'Car') {
    this.transportType = type;
    
    const daysWithBlocks = this.planner.days.filter(d => d.timeBlocks.length > 0);
    
    if (daysWithBlocks.length === 0) return;

    const updateRequests = daysWithBlocks.flatMap(day => 
      day.timeBlocks.map(block => 
        this.plannerService.rescheduleBlock(
          this.touristId, 
          day.date, 
          block.id, 
          {
            startTime: block.startTime,
            endTime: block.endTime,
            transportType: type
          }
        ).pipe(
          catchError(() => of(null))
        )
      )
    );

    if (updateRequests.length > 0) {
      forkJoin(updateRequests).subscribe({
        next: (results) => {
          this.loadPlanner();
        }
      });
    }
  }

  private refreshMonth(): void {
    this.showMonth = false;
    Promise.resolve().then(() => this.showMonth = true);
  }

  get hasWarnings(): boolean {
    return this.planner?.days?.some(d => d.warnings && d.warnings.length > 0) ?? false;
  }

  onOptimize(): void {
    if (this.isOptimizing) return;

    this.isOptimizing = true;
    this.plannerService.optimizePlanner(this.touristId).pipe(
      finalize(() => this.isOptimizing = false)
    ).subscribe({
      next: (result) => {
        this.planner = this.mapToursIntoPlanner(result.planner, this.tours);
        this.blockById.clear();
        this.planner.days.forEach(d => d.timeBlocks.forEach(b => this.blockById.set(b.id, b)));
        this.refreshMonth();
      },
      error: () => {
        this.loadPlanner();
      }
    });
  }

  private createSnapshot(): void {
    if (!this.planner) return;
  
    this.plannerSnapshot = {
      ...this.planner,
      days: this.planner.days.map(day => ({
        ...day,
        timeBlocks: day.timeBlocks.map(block => ({ ...block })),
        warnings: day.warnings ? [...day.warnings] : []
      }))
    };
  }

  private restoreSnapshot(): void {
    if (!this.plannerSnapshot) return;
  
    this.planner = this.plannerSnapshot;
    this.plannerSnapshot = undefined;
    this.refreshMonth();
  }

}