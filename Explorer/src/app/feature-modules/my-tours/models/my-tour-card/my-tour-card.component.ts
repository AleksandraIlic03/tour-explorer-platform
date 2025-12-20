import { Component, Input, OnInit } from "@angular/core";
import { TourExecution } from "../../../tour-execution/models/execution.model";
import { Tour } from '../../../tour-authoring/models/tour.model';
import { Router, ActivatedRoute } from "@angular/router";
import { MyToursService } from "../../services/my-tours.service";

@Component({
  selector: 'app-my-tour-card',
  templateUrl: './my-tour-card.component.html',
  styleUrls: ['./my-tour-card.component.css']
})
export class MyTourCardComponent implements OnInit {
  @Input() execution!: TourExecution;
  tour?: Tour;

  constructor(private router: Router, private route: ActivatedRoute, private myToursService: MyToursService) {}

  ngOnInit() {
    this.myToursService.getTourDetails(this.execution.tourId)
      .subscribe(t => this.tour = t);
  }

  goToDetails() {
    const from = this.router.url.startsWith('/my-tours') ? 'my-tours' : 'all-tours';
    this.router.navigate(['/public/tours', this.execution.tourId], { queryParams: { from } });
  }

  get statusClass() {
    return this.execution.status.toLowerCase();
  }
}
