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
import { NotesComponent } from './components/notes/notes.component';
import { MatFormFieldModule } from '@angular/material/form-field';

@NgModule({
  declarations: [
    PlannerComponent,
    CalendarHeaderComponent,
    MonthCalendarComponent,
    WeekCalendarComponent,
    DayCalendarComponent,
    TourDragListComponent,
    NotesComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    DragDropModule,
    MatButtonModule,
    MatFormFieldModule
  ]
})
export class PlannerModule { }