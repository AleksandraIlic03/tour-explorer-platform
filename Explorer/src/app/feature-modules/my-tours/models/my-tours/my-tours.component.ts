import { Component, OnInit } from '@angular/core';
import { MyTourItem } from '../../models/my-tour-item.model';
import { Router } from '@angular/router';
import { TourExecution } from '../../../tour-execution/models/execution.model';
import { MyToursService } from '../../services/my-tours.service';
import { TourDisplayService } from 'src/app/feature-modules/tour-display/services/tour-display.service';
import { MatDialog } from '@angular/material/dialog';
import { TourManualModalComponent } from 'src/app/feature-modules/tour-manual/tour-manual-modal/tour-manual-modal.component';
import { TourManualSlide } from 'src/app/feature-modules/tour-display/models/tour-manual.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

export type MyToursTab = 'PURCHASED' | 'SESSIONS';

@Component({
  selector: 'app-my-tours',
  templateUrl: './my-tours.component.html',
  styleUrls: ['./my-tours.component.css']
})
export class MyToursComponent implements OnInit {
  touristId: number
  items: MyTourItem[] = [];
  filtered: MyTourItem[] = [];
  selectedTab: MyToursTab = 'PURCHASED';
  selectedTourItemForModal?: MyTourItem;
  showSessionsModal = false;

  constructor(private service: MyToursService, private router: Router, private tourDisplayService: TourDisplayService, private dialog: MatDialog, private authService: AuthService) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;

    this.loadPurchased();
    this.tourDisplayService.getManualStatus('mytoursmanual').subscribe(res => {
    if (!res.seen) {
      this.dialog.open(TourManualModalComponent, {
        data: { slides: this.myToursSlides },
        width: '80%',
        maxWidth: '900px'
      });
      this.tourDisplayService.markManualAsSeen('mytoursmanual').subscribe();
    }
  });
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
    this.service.getPurchasedTourItems(this.touristId)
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

  myToursSlides: TourManualSlide[] = [
    { image: 'assets/images/manuals/mytours1.png', text: 'Here, you may view your purchased tours and see your tour session history. At first, upon buying a tour, it will be placed in the "Purchased" section of the page. Immediately upon starting the tour, though, the tour will be switched to "Tour sessions" section. In the "Purchased" part, clicking on the tour will lead you to the page with tour details. ' },
    { image: 'assets/images/manuals/mytours2.png', text: 'Once tour is switched to "Tour sessions" section, click on it to view the sessions you have had for this tour.' },
    { image: 'assets/images/manuals/mytours3.png', text: 'You will be able to continue your active sessions or view abandoned or completed ones. You may also filter your sessions to view only a certain status. ' },
    { image: 'assets/images/manuals/mytours4.png', text: 'If there are no active sessions for a particular tour, you can start the tour again by clicking on "Start again" button that will appear in that scenario. ' }
  ];

  openMyToursManual(): void { 
    (document.activeElement as HTMLElement | null)?.blur();
    this.tourDisplayService.getManualStatus('mytoursmanual').subscribe(res => { 
      const seen = res.seen; 
      this.dialog.open(TourManualModalComponent, { 
        data: { slides: this.myToursSlides }, 
        width: '80%', 
        maxWidth: '900px' }); 
      
      if (!seen) { this.tourDisplayService.markManualAsSeen('mytoursmanual').subscribe(); } 
    }); 
  }
}

