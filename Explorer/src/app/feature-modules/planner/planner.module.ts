import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { PlannerComponent } from './components/planner/planner.component';
import { MonthCalendarComponent } from './components/month-calendar/month-calendar.component';
import { DayCalendarComponent } from './components/day-calendar/day-calendar.component';
import { TourDragListComponent } from './components/tour-drag-list/tour-drag-list.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { CalendarHeaderComponent } from './components/calendar-header/calendar-header.component';
import { WeekCalendarComponent } from './components/week-calendar/week-calendar.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { NotesComponent } from './components/notes/notes.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';

@NgModule({
  declarations: [
    PlannerComponent,
    CalendarHeaderComponent,
    MonthCalendarComponent,
    WeekCalendarComponent,
    DayCalendarComponent,
    TourDragListComponent,
    NotesComponent,
    ConfirmDialogComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatFormFieldModule
  ]
})
export class PlannerModule { }