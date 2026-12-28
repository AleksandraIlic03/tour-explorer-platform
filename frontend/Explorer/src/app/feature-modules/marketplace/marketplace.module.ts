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
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { OrderItemCardComponent } from './shopping-cart/components/order-item-card/order-item-card.component';
import { WalletComponent } from './wallet/wallet.component';
import { WalletTransactionsComponent } from './wallet/wallet-transactions.component';
import { CouponComponent } from './coupon/components/coupon.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { BundlesComponent } from './bundles/bundles.component';
import { BundleCardComponent } from './bundles/bundle-card/bundle-card.component';
import { BundleFormComponent } from './bundles/bundle-form/bundle-form.component';
import { MatBadgeModule } from '@angular/material/badge';
import { GiftRecipientDialogComponent } from './gift-recipient-dialog/gift-recipient-dialog.component';

@NgModule({
  declarations: [
    ShoppingCartComponent,
    OrderItemCardComponent,
    WalletComponent,
    WalletTransactionsComponent,
    CouponComponent,
    BundlesComponent,
    BundleCardComponent,
    BundleFormComponent,
   
    GiftRecipientDialogComponent
  ],
  exports: [
    ShoppingCartComponent,
    WalletComponent,
    CouponComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatCardModule,
    MatInputModule, 
    MatChipsModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatBadgeModule
  ]
})
export class MarketplaceModule { }
