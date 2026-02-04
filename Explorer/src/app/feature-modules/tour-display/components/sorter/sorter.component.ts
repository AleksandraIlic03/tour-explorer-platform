import { Component, EventEmitter, Output } from '@angular/core';

export type SortOption =
  | 'NONE'
  | 'SALE_ASC'
  | 'SALE_DESC'
  | 'PRICE_ASC'
  | 'PRICE_DESC'
  | 'DIFF_ASC'
  | 'DIFF_DESC';

@Component({
  selector: 'app-sorter',
  templateUrl: './sorter.component.html',
  styleUrls: ['./sorter.component.css']
})

export class SorterComponent {
  @Output() sortChange = new EventEmitter<SortOption>();

  options: { label: string; value: SortOption }[] = [
    { label: 'Discount (%): Low → High', value: 'SALE_ASC' },
    { label: 'Discount (%): High → Low', value: 'SALE_DESC' },
    { label: 'Price: Low → High', value: 'PRICE_ASC' },
    { label: 'Price: High → Low', value: 'PRICE_DESC' },
    { label: 'Difficulty: Low → High', value: 'DIFF_ASC' },
    { label: 'Difficulty: High → Low', value: 'DIFF_DESC' }
  ];

  onSortChange(value: SortOption) {
    this.sortChange.emit(value);
  }
}
