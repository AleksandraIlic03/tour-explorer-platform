import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShoppingCartComponent } from './shopping-cart/components/shopping-cart-drawer/shopping-cart.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OrderItemCardComponent } from './shopping-cart/components/order-item-card/order-item-card.component';
import { WalletComponent } from './wallet/wallet.component';

@NgModule({
  declarations: [
    ShoppingCartComponent,
    OrderItemCardComponent,
    WalletComponent
  ],
  exports: [
    ShoppingCartComponent,
    WalletComponent
  ],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatListModule,
    MatProgressSpinnerModule
  ]
})
export class MarketplaceModule { }
