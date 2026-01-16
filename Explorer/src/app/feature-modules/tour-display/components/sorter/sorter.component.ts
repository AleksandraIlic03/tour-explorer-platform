import { Component, EventEmitter, Output } from '@angular/core';

export type SortOption =
  | 'NONE'
  | 'SALE_ASC'
  | 'SALE_DESC';

@Component({
  selector: 'app-sorter',
  templateUrl: './sorter.component.html',
  styleUrls: ['./sorter.component.css']
})

export class SorterComponent {
  @Output() sortChange = new EventEmitter<SortOption>();

  options: { label: string; value: SortOption }[] = [
    { label: 'Discount (%): Low → High', value: 'SALE_ASC' },
    { label: 'Discount (%): High → Low', value: 'SALE_DESC' }
  ];

  onSortChange(value: SortOption) {
    this.sortChange.emit(value);
  }
}
