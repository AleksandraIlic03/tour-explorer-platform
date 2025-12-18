import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShoppingCartComponent } from './shopping-cart/components/shopping-cart-drawer/shopping-cart.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { OrderItemCardComponent } from './shopping-cart/components/order-item-card/order-item-card.component';

@NgModule({
  declarations: [
    ShoppingCartComponent,
    OrderItemCardComponent
  ],
  exports: [
    ShoppingCartComponent
  ],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatListModule
  ]
})
export class MarketplaceModule { }
