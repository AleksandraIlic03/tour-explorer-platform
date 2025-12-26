import { Component, OnInit } from '@angular/core';
import { MyTourItem } from '../../models/my-tour-item.model';
import { Router } from '@angular/router';
import { TourExecution } from '../../../tour-execution/models/execution.model';
import { MyToursService } from '../../services/my-tours.service';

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
  selectedTourItemForModal?: MyTourItem;
  showSessionsModal = false;

  constructor(private service: MyToursService, private router: Router) {}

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

  startTour(execution: TourExecution) {
    if (!execution) return;
    this.router.navigate(['/tour-session', execution.tourId]);
    this.closeSessionsModal(); 
  }

  openSessionsModal(item: MyTourItem) {
     this.selectedTourItemForModal = item;
     this.showSessionsModal = true;
  }

  closeSessionsModal() {
    this.showSessionsModal = false;
  }

  startTourAgain(item: MyTourItem) {
    this.router.navigate(['/tour-session', item.tour.id]);
    this.closeSessionsModal();
  }
}

