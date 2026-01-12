import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { BundleService } from './bundle.service';
import { Bundle } from './bundle.model';
import { ToastService } from 'src/app/shared/toasts/toast.service';

@Component({
  selector: 'xp-bundles',
  templateUrl: './bundles.component.html',
  styleUrls: ['./bundles.component.css']
})
export class BundlesComponent implements OnInit {
  bundles: Bundle[] = [];
  user: any;
  
  showForm: boolean = false;
  selectedBundle: Bundle | null = null;

  constructor(
    private service: BundleService, 
    private auth: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.auth.user$.subscribe(user => {
      this.user = user;
      this.loadBundles();
    });
  }

  loadBundles(): void {
    if (this.user && this.user.id) {
        this.service.getByAuthor(this.user.id).subscribe(res => {
            this.bundles = res;
        });
    }
  }

  onCreate(): void {
    this.selectedBundle = null;
    this.showForm = true;
  }

  onEdit(bundle: Bundle): void {
    this.selectedBundle = bundle;
    this.showForm = true;
  }

  onFormClose(bundle: Bundle | null): void {
    this.showForm = false;

    if (bundle) {
        if (bundle.id === 0) {
            this.service.create(bundle, this.user.id).subscribe(() => this.loadBundles());
        } else {
            this.service.update(bundle).subscribe(() => this.loadBundles());
        }
    }
  }

  onDelete(id: number): void {
    this.service.delete(id).subscribe(() => this.loadBundles());
  }

  onPublish(id: number): void {
    this.service.publish(id).subscribe({
        next: () => {
            this.toastService.success('Bundle published successfully.');
            this.loadBundles();
        },
        error: (err) => {
            const errorMsg = err.error?.message || "Cannot publish! You need at least 2 published tours.";
            this.toastService.error(errorMsg, 8000);
        }
    });
  }

  onArchive(id: number): void {
    this.service.archive(id).subscribe(() => this.loadBundles());
  }
}