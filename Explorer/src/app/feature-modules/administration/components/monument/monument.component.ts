import { Component, OnInit } from '@angular/core';
import { AdministrationService } from '../../services/administration.service';
import { Monument } from '../../models/monument.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';


@Component({
  selector: 'xp-monument',
  templateUrl: './monument.component.html',
  styleUrls: ['./monument.component.css']
})
export class MonumentComponent implements OnInit {

  monument: Monument[] = [];
  selectedMonument: Monument;
  shouldRenderMonumentForm: boolean = false;
  shouldEdit: boolean = false;
  
  constructor(private service: AdministrationService) { }

  ngOnInit(): void {
    this.getMonument();
  }
  
  deleteMonument(id: number): void {
    this.service.deleteMonument(id).subscribe({
      next: () => {
        this.getMonument();
      },
    })
  }

  getMonument(): void {
    this.service.getMonument().subscribe({
      next: (result: PagedResults<Monument>) => {
        this.monument = result.results;
      },
      error: () => {
      }
    })
  }

  onEditClicked(monument: Monument): void {
    this.selectedMonument = monument;
    this.shouldRenderMonumentForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.shouldEdit = false;
    this.shouldRenderMonumentForm = true;
  }
}
