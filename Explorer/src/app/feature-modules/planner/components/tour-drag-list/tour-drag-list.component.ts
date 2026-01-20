import { Component, Input, OnChanges } from '@angular/core';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';

@Component({
  selector: 'app-tour-drag-list',
  templateUrl: './tour-drag-list.component.html',
  styleUrls: ['./tour-drag-list.component.css']
})
export class TourDragListComponent implements OnChanges {
  @Input() tours: Tour[] = [];
  
  searchText = '';
  filteredTours: Tour[] = [];

  ngOnChanges() {
    this.filterTours();
  }

  onSearchChange() {
    this.filterTours();
  }

  private filterTours() {
    if (!this.searchText.trim())
      this.filteredTours = this.tours;

    else {
      const search = this.searchText.toLowerCase();
      this.filteredTours = this.tours.filter(tour => tour.name.toLowerCase().includes(search));
    }
  }
}
