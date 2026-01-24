import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ShoppingCartComponent } from './shopping-cart/components/shopping-cart-drawer/shopping-cart.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { OrderItemCardComponent } from './shopping-cart/components/order-item-card/order-item-card.component';
import { WalletComponent } from './wallet/wallet.component';
import { CouponComponent } from './coupon/components/coupon.component';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { BundlesComponent } from './bundles/bundles.component';
import { BundleCardComponent } from './bundles/bundle-card/bundle-card.component';
import { BundleFormComponent } from './bundles/bundle-form/bundle-form.component';
import { MatBadgeModule } from '@angular/material/badge';

@NgModule({
  declarations: [
    ShoppingCartComponent,
    OrderItemCardComponent,
    WalletComponent,
    CouponComponent,
    BundlesComponent,
    BundleCardComponent,
    BundleFormComponent
  ],
  exports: [
    ShoppingCartComponent,
    WalletComponent,
    CouponComponent
  ],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatInputModule, 
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatBadgeModule
  ]
})
export class MarketplaceModule { }
