import { Component, OnInit } from '@angular/core';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';
import { SortOption } from '../sorter/sorter.component';

@Component({
  selector: 'app-tour-list',
  templateUrl: './tour-list.component.html',
  styleUrls: ['./tour-list.component.css']
})
export class TourListComponent implements OnInit {
  tours: TourDisplay[] = [];
  sortOption: SortOption = 'NONE';
  tourFilter: 'ALL' | 'SALE' = 'ALL';
  saleMap = new Map<number, number>();

  constructor(private tourService: TourDisplayService) {}

  ngOnInit(): void {
    this.tourService.getAllTours().subscribe(data => {
      this.tours = data.results;
    });
  }

  onSaleChecked(event: { tourId: number; discount: number }) {
    this.saleMap.set(event.tourId, event.discount);
  }

  setFilter(filter: 'ALL' | 'SALE') {
    this.tourFilter = filter;
  }

  setSort(option: SortOption) {
    this.sortOption = option;
  }

  get filteredTours(): TourDisplay[] {
    let result = [...this.tours];

    if (this.tourFilter === 'SALE')
      result = result.filter(t => this.saleMap.get(t.id!)! > 0);

    switch (this.sortOption) {
      case 'SALE_ASC':
        return result.sort((a, b) => this.saleMap.get(a.id)! - this.saleMap.get(b.id)!);
      case 'SALE_DESC':
        return result.sort((a, b) => this.saleMap.get(b.id)! - this.saleMap.get(a.id)!);
      default:
        return result;
    }
  }
}
