import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { PlannerDay } from '../../model/planner-day.model';
import { PlannerTimeBlock } from '../../model/planner-time-block.model';
import { addMinutesToTime, formatSlot, minutesToTime, timeToMinutes } from 'src/app/shared/utils/time';
import { PlannerWarning } from '../../model/planner-warning.model';

@Component({
  selector: 'app-week-calendar',
  templateUrl: './week-calendar.component.html',
  styleUrls: ['./week-calendar.component.css']
})
export class WeekCalendarComponent implements OnChanges {
  @Input() plannerDays: PlannerDay[] = [];
  @Input() date!: Date;
  @Output() tourDropped = new EventEmitter<{ prevContainer: string; date: string; tour: Tour; block: any }>();
  @Output() tourRescheduled = new EventEmitter<{ block: PlannerTimeBlock, date: string }>();

  days: PlannerDay[] = [];
  slots = Array.from({ length: 96 }, (_, i) => ({ hour: Math.floor(i / 4), minute: (i % 4) * 15 }));
  slotHeight = 61;

  private resizingBlock?: PlannerTimeBlock;
  private resizeEdge?: 'top' | 'bottom';
  private resizeStartY = 0;
  private resizeStartTop = 0;
  private resizeStartHeight = 0;

  ngOnChanges() {
    this.buildWeek();
  }

  private buildWeek() {
    const base = new Date(this.date);
    const start = new Date(base);
    const dayOfWeek = base.getDay();
    const offset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    start.setDate(base.getDate() - offset);

    this.days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      this.days.push({ id: 0, date: d.toISOString().split('T')[0], timeBlocks: [] });
    }
  }

  getBlocksForDay(day: PlannerDay): PlannerTimeBlock[] {
    return this.plannerDays.find(d => d.date === day.date)?.timeBlocks ?? [];
  }

  onDrop(event: CdkDragDrop<PlannerTimeBlock>, day: PlannerDay, slot: { hour: number, minute: number }) {
    const data = event.item.data;
    const prevContainer = event.previousContainer.id;

    if(prevContainer == event.container.id && data.startTime == formatSlot(slot) + ":00") return

    if (prevContainer === 'tourList')
      this.onAddDrop(event, -1, day, formatSlot(slot));

    else {
      const duration = timeToMinutes(data.endTime) - timeToMinutes(data.startTime);
      data.startTime = formatSlot(slot);
      data.endTime = addMinutesToTime(data.startTime, duration);

      if (prevContainer != event.container.id)
        this.onAddDrop(event, data.id, day, formatSlot(slot));
      else
        this.onRescheduleDrop(data, day.date);
    }
  }

  onAddDrop(event: CdkDragDrop<PlannerTimeBlock>, blockId: number, day: PlannerDay, hour: string) {
    const prevContainer = event.previousContainer.id;
    let tour, block;

    if (prevContainer === 'tourList') {
      tour = event.item.data;
      block = { id: blockId, tourId: tour.id, startTime: `${hour.toString().padStart(2, '0')}:00`, endTime: ''};
    }
    else {
      tour = event.item.data.tour;
      block = { id: blockId, tourId: tour.id, startTime: event.item.data.startTime, endTime: event.item.data.endTime };
    }
    this.tourDropped.emit({ prevContainer, date: day.date, tour: tour, block: block });
  }

  onRescheduleDrop(block: PlannerTimeBlock, date: string) {
    this.tourRescheduled.emit({ block, date });
  }

  getBlockTop(block: PlannerTimeBlock): number {
    const startMinutes = timeToMinutes(block.startTime);
    return startMinutes * (this.slotHeight / 15);
  }

  getBlockHeight(block: PlannerTimeBlock): number {
    const start = timeToMinutes(block.startTime);
    const end = timeToMinutes(block.endTime);
    return (end - start) * (this.slotHeight / 15);
  }

  startResize(event: MouseEvent, block: PlannerTimeBlock, edge: 'top' | 'bottom') {
    event.preventDefault();
    event.stopPropagation();
      
    this.resizingBlock = block;
    this.resizeEdge = edge;
    this.resizeStartY = event.clientY;
    this.resizeStartTop = this.getBlockTop(block);
    this.resizeStartHeight = this.getBlockHeight(block);
      
    document.addEventListener('mousemove', this.onResizeMove);
    document.addEventListener('mouseup', this.onResizeEnd);
  }
  
  private onResizeMove = (event: MouseEvent) => {
    if (!this.resizingBlock || !this.resizeEdge) return;
    
    const deltaY = event.clientY - this.resizeStartY;
    const snapInterval = this.slotHeight / 4;
    const snappedDelta = Math.round(deltaY / snapInterval) * snapInterval;
      
    if (this.resizeEdge === 'top') {
      const newTop = this.resizeStartTop + snappedDelta;
      const newHeight = this.resizeStartHeight - snappedDelta;
        
      if (newHeight >= snapInterval && newTop >= 0) {
        const newStartMinutes = Math.round((newTop / (this.slotHeight * 4 / 60)));
        this.resizingBlock.startTime = minutesToTime(newStartMinutes);
      }
    } 
      
    else {
      const newHeight = this.resizeStartHeight + snappedDelta;
        
      if (newHeight >= snapInterval) {
        const startMinutes = timeToMinutes(this.resizingBlock.startTime);
        const newEndMinutes = startMinutes + Math.round((newHeight / (this.slotHeight * 4 / 60)));
          
        if (newEndMinutes <= 24 * 60)
          this.resizingBlock.endTime = minutesToTime(newEndMinutes);
      }
    }
  }
  
  private onResizeEnd = () => {
    if (this.resizingBlock) {
      const day = this.plannerDays.find(d => d.timeBlocks.some(b => b.id === this.resizingBlock!.id));
      if(day) this.tourRescheduled.emit({ block: this.resizingBlock, date: day.date });
    }
      
    this.resizingBlock = undefined;
    this.resizeEdge = undefined;
      
    document.removeEventListener('mousemove', this.onResizeMove);
    document.removeEventListener('mouseup', this.onResizeEnd);
  }

  draggingBlockId?: number;

  isDragging(block: PlannerTimeBlock): boolean {
    return this.draggingBlockId === block.id;
  }

  onDragStarted(block: PlannerTimeBlock) {
    this.draggingBlockId = block.id;
  }

  onDragEnded() {
    this.draggingBlockId = undefined;
  }

  getWarnings(day: PlannerDay): PlannerWarning[] {
    const plannerDay = this.plannerDays.find(d => d.date === day.date);
    return plannerDay?.warnings || [];
  }

  hasWarning(block: PlannerTimeBlock, day: PlannerDay): boolean {
    const warnings = this.getWarnings(day);
    return warnings.some(warning => warning.affectedBlockIds.includes(block.id));
  }

  getWarningMessage(day: PlannerDay, block?: PlannerTimeBlock): string {
    const warnings = this.getWarnings(day);

    if (block) {
      const blockWarnings = warnings.filter(warning => warning.affectedBlockIds.includes(block.id));

      return blockWarnings.map(w => {
        let message = '';
        
        switch(w.type) {
          case 'NoBreaks':
            message = "The break between this tour and the others is too short";
            break;
          case 'LateNightActivity':
            message = "This tour is planned for very late at night (after 22:00)"
            break;
          default:
            message = w.message;
        }
        
        return `⚠ ${message}`;
      }).join('\n');
    }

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
