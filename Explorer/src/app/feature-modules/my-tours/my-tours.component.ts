import { Component, OnInit } from '@angular/core';
import { MyToursService } from './services/my-tours.service';
import { MyTourItem } from './models/my-tour-item.model';

export type MyToursTab = 'PURCHASED' | 'SESSIONS';

@Component({
  selector: 'app-my-tours',
  templateUrl: './my-tours.component.html',
  styleUrls: ['./my-tours.component.css']
})
export class MyToursComponent implements OnInit {

  items: MyTourItem[] = [];
  filtered: MyTourItem[] = [];
  selectedTab: MyToursTab = 'PURCHASED';

  constructor(private service: MyToursService) {}

  ngOnInit(): void {
    this.loadPurchased();
  }

  setTab(tab: MyToursTab) {
    this.selectedTab = tab;

    if (tab === 'PURCHASED') {
      this.loadPurchased();
    } else {
      this.loadSessions();
    }
  }

  private loadPurchased() {
    this.service.getPurchasedTourItems()
      .subscribe(items => {
        this.items = items;
        this.filtered = items;
      });
  }

  private loadSessions() {
    this.service.getSessionTours()
      .subscribe(items => {
        this.items = items;
        this.filtered = items;
      });
  }
}

