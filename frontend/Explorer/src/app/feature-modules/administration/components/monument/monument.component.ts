import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrationService } from '../../services/administration.service';
import { Monument } from '../../models/monument.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';


@Component({
  selector: 'xp-monument',
  templateUrl: './monument.component.html',
  styleUrls: ['./monument.component.css']
})
export class MonumentComponent implements OnInit {

  monument: Monument[] = [];
  
  constructor(
    private service: AdministrationService,
    private router: Router,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.getMonument();
  }
  
  deleteMonument(id: number): void {
    this.service.deleteMonument(id).subscribe({
      next: () => {
        this.getMonument();
        this.toastService.success('Monument deleted successfully');
      },
      error: () => {
        this.toastService.error('Failed to delete monument');
      }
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
    this.router.navigate(['/monument', monument.id, 'edit']);
  }

  onAddClicked(): void {
    this.router.navigate(['/monument/new']);
  }
}
