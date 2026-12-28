import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';

@Component({
  selector: 'app-tour-drag-list',
  templateUrl: './tour-drag-list.component.html',
  styleUrls: ['./tour-drag-list.component.css']
})
export class TourDragListComponent implements OnChanges {
  @Input() tours: Tour[] = [];
  @Input() currentTransportMap: Map<number, 'Walking' | 'Bicycle' | 'Car'> = new Map();
  @Output() transportSelected = new EventEmitter<{tour: Tour, type: 'Walking' | 'Bicycle' | 'Car'}>();
  
  searchText = '';
  filteredTours: Tour[] = [];
  transportMenuMap = new Map<number, any>();
  menuMap: { [key: number]: any } = {};

  ngOnChanges() {
    if (!this.tours || this.tours.length === 0) {
      this.filteredTours = [];
      return;
    }

    this.filterTours();
    
    this.filteredTours.forEach(tour => {
      if (tour.id != null) {
        if (this.currentTransportMap.has(tour.id)) {
          this.transportMenuMap.set(tour.id, this.currentTransportMap.get(tour.id)!);
        } else if (!this.transportMenuMap.has(tour.id)) {
          this.transportMenuMap.set(tour.id, 'Walking');
        }
      }
    });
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

  selectTransport(tour: Tour, type: 'Walking' | 'Bicycle' | 'Car') {
    this.transportMenuMap.set(tour.id!, type);
    this.transportSelected.emit({ tour, type });
  }
}
