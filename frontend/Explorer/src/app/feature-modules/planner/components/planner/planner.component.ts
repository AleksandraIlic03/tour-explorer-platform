import { Component, OnInit } from '@angular/core';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PlannerService } from '../../services/planner.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { PlannerTimeBlock } from '../../model/planner-time-block.model';
import { CalendarView } from '../calendar-header/calendar-header.component';
import { Planner } from '../../model/planner.model';
import { catchError, combineLatest, concatMap, EMPTY, Subject, finalize, of } from 'rxjs';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { addMinutesToTime } from 'src/app/shared/utils/time';
import { PlannerDay } from '../../model/planner-day.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { PlannerGenerationOptions } from '../../model/planner-generation-options.model';
import { PremiumService } from 'src/app/feature-modules/stakeholders/services/premium.service';

@Component({
  selector: 'app-planner',
  templateUrl: './planner.component.html',
  styleUrls: ['./planner.component.css']
})
export class PlannerComponent implements OnInit {
  touristId: number;
  tours: Tour[];
  view: CalendarView = 'month';
  date = new Date();
  planner: Planner;
  selectedTabIndex: number = 0;
  showMonth = true; 

  isOptimizing = false;
  isPremium = false;
  private blockById = new Map<number, PlannerTimeBlock>();
  private plannerSnapshot?: Planner;
  tourTransportMap = new Map<number, 'Walking' | 'Bicycle' | 'Car'>();

  private addAction$ = new Subject<{date: string, tourId: number, start: string, end: string, duration: number, transportType: 'Walking' | 'Bicycle' | 'Car'}>();
  private removeAction$ = new Subject<{date: string, blockId: number}>();
  private moveAction$ = new Subject<{date: string, tourId: number, start: string, end: string, duration: number, prevDate: string, blockId: number, transportType: 'Walking' | 'Bicycle' | 'Car'}>();
  private rescheduleAction$ = new Subject<{date: string, blockId: number, start: string, end: string, transportType: 'Walking' | 'Bicycle' | 'Car'}>();

  constructor(private plannerService: PlannerService, private tourService: TourDisplayService, private authService: AuthService, private toastService: ToastService, private dialog: MatDialog, private premiumService: PremiumService) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;

    this.premiumService.getStatus().subscribe({
      next: (isPremium) => {
        this.isPremium = isPremium;
      },
      error: () => {
        this.isPremium = false;
      }
    });

    this.addAction$.pipe(
      concatMap(data =>
        this.plannerService.addBlock(this.touristId, data.date, { 
          tourId: data.tourId, 
          startTime: data.start, 
          endTime: data.end, 
          duration: data.duration, 
          transportType: data.transportType 
        }).pipe(
          catchError((error) => {
            this.restoreSnapshot();
            const errorMessage = error.error?.message || error.error || 'Failed to add tour to planner';
            this.toastService.error(errorMessage);
            return of(null);
          }),
          finalize(() => this.loadPlanner())
        )
      )
    ).subscribe({
      next: (updatedDay) => {
        if (!updatedDay) return;
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(updatedDay);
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
      next: () => this.plannerSnapshot = undefined
    });

    this.moveAction$.pipe(
      concatMap(data => {
        this.createSnapshot();
        return this.plannerService.addBlock(this.touristId, data.date, { 
          tourId: data.tourId, 
          startTime: data.start, 
          endTime: data.end, 
          duration: data.duration, 
          transportType: data.transportType
         }).pipe(
          concatMap((addedDay) => 
            this.plannerService.removeBlock(this.touristId, data.prevDate, data.blockId).pipe(concatMap((removedDay) => of({ addedDay, removedDay }))
            )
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
      next: (result) => {
        this.plannerSnapshot = undefined;
        this.updateDayInPlanner(result.addedDay);
        this.updateDayInPlanner(result.removedDay);
        this.loadPlanner();
      }
    });
    
    this.rescheduleAction$.pipe(
      concatMap(data => {
        this.createSnapshot();
        return this.plannerService.rescheduleBlock(this.touristId, data.date, data.blockId, { 
          startTime: data.start, 
          endTime: data.end, 
          transportType: this.blockById.get(data.blockId)?.transportType ?? data.transportType 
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
    if (!this.planner || !updatedDay) return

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
    combineLatest([
      this.tourService.getPurchasedTours(this.touristId),
      this.plannerService.getPlanner(this.touristId)
    ]).subscribe({
      next: ([tours, planner]) => {
        
        this.tours = tours;
        this.planner = this.mapToursIntoPlanner(planner, tours);

        this.tourTransportMap.clear();
        this.planner.days.forEach(day => {
              day.timeBlocks.forEach(block => {
               if (block.tour?.id != null) {
                this.tourTransportMap.set(block.tour.id, block.transportType ?? 'Walking');
               }
             });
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
    const transportType = this.tourTransportMap.get(event.tour.id ?? 0) ?? 'Walking';

    start = event.block.startTime == '' ? "00:00:00" : event.block.startTime;

    if(event.block.endTime == '')
      end = event.prevContainer != 'tourList' || this.view != 'month' ? addMinutesToTime(start, duration) : "00:00:00";
    else
      end = this.view != 'month' ? event.block.endTime : "00:00:00";

    if(event.prevContainer == 'day-' + event.date) return;
    
    if(event.prevContainer != 'tourList')
      this.moveAction$.next({ date: event.date, tourId: event.tour.id ?? 0, start, end, duration, blockId: event.block.id, prevDate: event.prevContainer.replace('day-', ""), transportType })
    else
      this.addAction$.next({ date: event.date, tourId: event.tour.id ?? 0, start, end, duration, transportType });
  }

  onRemoveDrop(event: CdkDragDrop<any>) {
    const block = event.item.data;
    if (!block?.id || event.previousContainer.id == 'tourList') return;

    const date = event.previousContainer.id.replace('day-', "");
    this.removeAction$.next({ date: date, blockId: block.id });
  }

  onRescheduleDrop(data: { block: PlannerTimeBlock, date: string }) {
    if (!data.block.id) return;
    const transportType = data.block.transportType ?? 'Walking';
    this.rescheduleAction$.next({ date: data.date, blockId: data.block.id, start: data.block.startTime, end: data.block.endTime, transportType })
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

  onTourTransportSelected(event: {tour: Tour, type: 'Walking' | 'Bicycle' | 'Car'}) {
    this.tourTransportMap.set(event.tour.id!, event.type);
    this.planner.days.forEach(day => {
    day.timeBlocks
      .filter(block => block.tour?.id === event.tour.id)
      .forEach(block => {
        this.updateBlockTransport(block.id, day.date, event.type);
      });
  });
  }

  updateBlockTransport(blockId: number, date: string, type: 'Walking' | 'Bicycle' | 'Car') {
    this.plannerService.rescheduleBlock(this.touristId, date, blockId, {
      startTime: this.blockById.get(blockId)?.startTime ?? '00:00:00',
      endTime: this.blockById.get(blockId)?.endTime ?? '00:00:00',
      transportType: type
    }).subscribe({
      next: (updatedDay) => this.updateDayInPlanner(updatedDay)
    });
  }

  confirmOverwrite(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Overwrite Planner?',
        message: 'This will overwrite your current plan. Do you want to continue?'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.generatePlanner();
      }
    });
  }

  onGenerate(): void {
    (document.activeElement as HTMLElement)?.blur();
    if (!this.planner) return;

    const hasExistingPlan =
      this.planner.days.some(d => d.timeBlocks && d.timeBlocks.length > 0);

    if (hasExistingPlan) {
      this.confirmOverwrite();
    } else {
      this.generatePlanner();
    }
  }


 private generatePlanner(): void {
    const options = this.buildGenerationOptions();

    this.plannerService.generatePlan(this.touristId, options).subscribe({
      next: (planner) => {
        this.planner = this.mapToursIntoPlanner(planner, this.tours);

        this.blockById.clear();
        this.planner.days.forEach(d =>
          d.timeBlocks.forEach(b => this.blockById.set(b.id, b))
        );

        this.refreshMonth();
        this.toastService.success('Plan generated successfully');
      },
      error: () => {
        this.toastService.error('Failed to generate plan');
        this.loadPlanner();
      }
    });
  }

  private buildGenerationOptions(): PlannerGenerationOptions {
     const start = this.date.toISOString().split('T')[0];

     if (this.view === 'month') {
       return {
         startDate: start,
         numberOfDays: 30,
         maxToursPerDay: 1
       };
     }

     if (this.view === 'week') {
       return {
         startDate: start,
         numberOfDays: 7,
         maxToursPerDay: 2
       };
     }

     return {
      startDate: start,
      numberOfDays: 1,
      maxToursPerDay: 3
    };
  }


}
