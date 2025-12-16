import { Component, OnInit } from '@angular/core';
import { TourDisplayService } from '../../services/tour-display.service';
import { TourDisplay } from '../../models/tour-display.model';

@Component({
  selector: 'app-tour-list',
  templateUrl: './tour-list.component.html',
  styleUrls: ['./tour-list.component.css']
})
export class TourListComponent implements OnInit {
  tours: TourDisplay[] = [];

  constructor(private tourService: TourDisplayService) {}

  ngOnInit(): void {
    this.tourService.getAllTours().subscribe(data => {
      this.tours = data.results;
    });
  }
}
