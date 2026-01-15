import { TourExecution } from "../../../tour-execution/models/execution.model";
import { Tour } from '../../../tour-authoring/models/tour.model';
import { Component, Input, OnInit, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { MyToursService } from "../../services/my-tours.service";
import { MyTourItem } from "../../models/my-tour-item.model";
import { EventEmitter } from "@angular/core";

@Component({
  selector: 'app-my-tour-card',
  templateUrl: './my-tour-card.component.html',
  styleUrls: ['./my-tour-card.component.css']
})
export class MyTourCardComponent {
  @Input() item!: MyTourItem;
  @Input() showStartButton: boolean = false;
  @Output() openSessionsModal = new EventEmitter<MyTourItem>();

  constructor(private router: Router, private route: ActivatedRoute, private myToursService: MyToursService) {}

  goToDetails() {
    const tourId = this.item.hasSession ? this.item.execution!.tourId : this.item.tour!.id;
    const from = this.router.url.startsWith('/my-tours') ? 'my-tours' : 'all-tours';
    this.router.navigate(['/public/tours', tourId], { queryParams: { from } });
  }

  goToCardClick() {
    if (this.showStartButton) {
      this.goToDetails();
    } else if (this.item.hasSession) {
      this.openSessionsModal.emit(this.item);
    } else {
      this.goToDetails();
    }
  }


  startTour() {
    const tourId = this.item.hasSession ? this.item.execution!.tourId : this.item.tour!.id;
    this.router.navigate(['/tour-session', tourId]);
  }


  get tourName(): string {
    if (this.item.hasSession) {
      return this.item.tour?.name || this.item.execution?.tourName || 'Unnamed Tour';
    } else {
      return this.item.tour?.name || 'Unnamed Tour';
    }
  }

  get tourDescription(): string {
    if (this.item.hasSession) {
      return this.item.tour?.description || this.item.execution?.tourDescription || '';
    } else {
      return this.item.tour?.description || '';
    }
  }

  get tags(): string[] {
    return this.item.tour?.tags || this.item.execution?.tags || [];
  }

}
