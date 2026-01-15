import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from "@angular/core";
import { TourSale } from "../../models/tour-sale.model";
import { TourSaleService } from "../../services/tour-sales.service";
import { ToastService } from "src/app/shared/toasts/toast.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Tour } from "../../models/tour.model";
import { MAT_DATE_LOCALE } from "@angular/material/core";
import { MAT_MOMENT_DATE_ADAPTER_OPTIONS } from '@angular/material-moment-adapter';

@Component({
  selector: 'xp-tour-sale-form',
  templateUrl: './tour-sale-form.component.html',
  styleUrls: ['./tour-sale-form.component.css'],
  providers: [
        { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
        { provide: MAT_MOMENT_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } }
    ]
})
export class TourSaleFormComponent implements OnChanges, OnInit {
  @Output() formClosed = new EventEmitter<TourSale>();
  @Input() sales: TourSale[];
  @Input() sale: TourSale;
  @Input() shouldEdit: boolean = false;
  @Input() authorId: number;
  @Input() tours: Tour[];

  statuses = ["Active", "Expired", "Inactive"];
  minExpirationDate: string;
  maxExpirationDate: string;

  constructor(private service: TourSaleService, private toastService: ToastService) { }

  ngOnInit(): void {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    this.minExpirationDate = date.toISOString().split('T')[0];
    date.setDate(date.getDate() + 13);
    this.maxExpirationDate = date.toISOString().split('T')[0];
  }

  ngOnChanges(): void {
    this.saleForm.reset();
    if(this.shouldEdit && this.sale) {
      this.saleForm.patchValue({
        tours: this.tours,
        discount: this.sale.discountPercentage,
        expiration: this.sale.expirationDate
      });
    }
  }

  saleForm = new FormGroup({
    tours: new FormControl<Tour[]>([], [control => (control.value?.length > 0 ? null : { required: true })]),
    discount: new FormControl<number | null>(null, [Validators.required, Validators.min(1), Validators.max(100)]),
    expiration: new FormControl<Date | null>(null, [Validators.required])
  });

  onCreateSale(): void {
    if(this.saleForm.invalid) {
      this.saleForm.markAllAsTouched();
      return;
    }

    const newSale: TourSale = {
      id: 0,
      authorId: this.authorId,
      tourIds: this.saleForm.value.tours?.map(t => t.id) as number[] || [],
      discountPercentage: this.saleForm.value.discount as number,
      expirationDate: this.saleForm.value.expiration as Date,
      creationDate: new Date(),
      isActive: true
    };

    this.service.createSale(newSale).subscribe({
      next: () => {
        this.sale = newSale;
        this.formClosed.emit();
        this.toastService.success('Sale successfully created');
      },
      error: () => this.toastService.error('Failed to create sale')
    });
  }

  onUpdateSale(): void {
    if(this.saleForm.invalid) {
      this.saleForm.markAllAsTouched();
      return;
    }

    const updatedSale: TourSale = {
      id: this.sale.id,
      authorId: this.sale.authorId,
      tourIds: this.saleForm.value.tours?.map(t => t.id) as number[] || [],
      discountPercentage: this.saleForm.value.discount as number,
      expirationDate: this.saleForm.value.expiration as Date,
      creationDate: this.sale.creationDate,
      isActive: this.sale.isActive
    };

    this.service.updateSale(updatedSale).subscribe({
      next: () => {
        this.sale = updatedSale;
        this.formClosed.emit();
        this.toastService.success('Sale successfully updated');
      },
      error: () => this.toastService.error('Failed to update sale')
    });
  }
}
