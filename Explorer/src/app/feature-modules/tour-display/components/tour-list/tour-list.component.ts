import { Component, OnInit } from '@angular/core';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';

import { SortOption } from '../sorter/sorter.component';

import { TourManualSlide } from '../../models/tour-manual.model';
import { MatDialog } from '@angular/material/dialog';
import { TourManualModalComponent } from 'src/app/feature-modules/tour-manual/tour-manual-modal/tour-manual-modal.component';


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

  showBuyManual = false;


  constructor(private tourService: TourDisplayService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.tourService.getAllTours().subscribe(data => {
      this.tours = data.results;
    });
     this.tourService.getManualStatus('buymanual').subscribe(res => {
       if (!res.seen) {
         this.dialog.open(TourManualModalComponent, {
          data: { slides: this.buyManualSlides },
          width: '80%',
          maxWidth: '900px'
        });

        this.tourService.markManualAsSeen('buymanual').subscribe();
      }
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

  buyManualSlides: TourManualSlide[] = [
    { image: 'assets/images/manuals/buymanual1.png', text: 'Click on any tour you\'re interested in to navigate to a page with its details and an option to buy it.' },
    { image: 'assets/images/manuals/buymanual2.png', text: 'Once clicked, you will be able to view additional details of this tour, including its first keypoint. Other keypoints will become visible to you once you purchase the tour. To buy it, click on \'Buy tour\' button.' },
    { image: 'assets/images/manuals/buymanual3.png', text: 'Upon buying, you will be able to view the tour in your shopping cart in the right upper corner. Click on \'Checkout\' to complete the purchase.' },
    { image: 'assets/images/manuals/buymanual4.png', text: 'Afterwards, you will be navigated to the page where you can view your purchased tours and start them. To begin any of the tours, click on \'Start tour\'. This page can also be found in the right upper corner by the name \'My tours\'.' }
  ];
  
 openBuyManual(): void { 
    (document.activeElement as HTMLElement | null)?.blur();
    this.tourService.getManualStatus('buymanual').subscribe(res => { 
      const seen = res.seen; 
      this.dialog.open(TourManualModalComponent, { 
        data: { slides: this.buyManualSlides }, 
        width: '80%', 
        maxWidth: '900px' }); 
      
      if (!seen) { this.tourService.markManualAsSeen('buymanual').subscribe(); } 
    }); 
  }


}


