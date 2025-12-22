import { Component, Input, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { MyToursService } from "../services/my-tours.service";
import { MyTourItem } from "../models/my-tour-item.model";

@Component({
  selector: 'app-my-tour-card',
  templateUrl: './my-tour-card.component.html',
  styleUrls: ['./my-tour-card.component.css']
})
export class MyTourCardComponent {
  @Input() item!: MyTourItem;
  @Input() showStartButton: boolean = false;

  constructor(private router: Router, private route: ActivatedRoute, private myToursService: MyToursService) {}

  goToDetails() {
    const tourId = this.item.hasSession ? this.item.execution!.tourId : this.item.tour!.id;
    const from = this.router.url.startsWith('/my-tours') ? 'my-tours' : 'all-tours';
    this.router.navigate(['/public/tours', tourId], { queryParams: { from } });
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
