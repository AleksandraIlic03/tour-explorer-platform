import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { OrderItem } from '../../model/order-item.model';
import { ShoppingCartService } from '../../shopping-cart.service';

@Component({
  selector: 'app-order-item-card',
  templateUrl: './order-item-card.component.html',
  styleUrls: ['./order-item-card.component.css']
})
export class OrderItemCardComponent {
  @Input() touristId: number;
  @Input() tour!: OrderItem;
  @Output() cartUpdated = new EventEmitter<void>();
  @Output() closeDrawer = new EventEmitter<void>();

  constructor(private router: Router, private cartService: ShoppingCartService) {}

  goToDetail(): void {
    this.router.navigate(['/public/tours', this.tour.tourId]);
    this.closeDrawer.emit();
  }

  removeFromCart(event: MouseEvent): void {
    event.stopPropagation();
    const recipientId = this.tour.isGift && this.tour.giftRecipients && this.tour.giftRecipients.length > 0
      ? this.tour.giftRecipients[0].id
      : undefined;

    this.cartService.removeFromCart(this.touristId, this.tour.tourId, recipientId).subscribe({
      next: () => { this.cartUpdated.emit(); }
    });
  }
}
