import { Component, OnInit } from '@angular/core';
import { TourExecution } from '../../../tour-execution/models/execution.model';
import { MyToursService } from '../../services/my-tours.service';

export type MyToursTab = 'ALL' | 'ACTIVE' | 'COMPLETED' | 'ABANDONED';

@Component({
  selector: 'app-my-tours',
  templateUrl: './my-tours.component.html',
  styleUrls: ['./my-tours.component.css']
})
export class MyToursComponent implements OnInit {

  executions: TourExecution[] = [];
  filtered: TourExecution[] = [];
  selectedTab: MyToursTab = 'ALL';

  constructor(private service: MyToursService) {}

  ngOnInit(): void {
    this.service.getForUser().subscribe(data => {
      this.executions = data;
      this.applyFilter();
    });
  }

  setTab(tab: MyToursTab): void {
    this.selectedTab = tab;
    this.applyFilter();
  }

  applyFilter(): void {
    if (this.selectedTab === 'ALL') {
      this.filtered = this.executions;
      return;
    }

    this.filtered = this.executions.filter(
      e => e.status.toUpperCase() === this.selectedTab
    );
  }

}
