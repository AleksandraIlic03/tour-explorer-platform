import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeComponent } from './home/home.component';
import { NavbarComponent } from './navbar/navbar.component';
import { SubheaderComponent } from './subheader/subheader.component';
import { FooterComponent } from './footer/footer.component';
import { NotificationBellComponent } from './navbar/notification-bell/notification-bell.component';
import { NotificationsPageComponent } from './notifications-page/notifications-page.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { RouterModule } from '@angular/router';
import { MarketplaceModule } from '../marketplace/marketplace.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    HomeComponent,
    NavbarComponent,
    SubheaderComponent,
    FooterComponent,
    NotificationBellComponent,
    NotificationsPageComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    MarketplaceModule,
    SharedModule
  ],
  exports: [
    NavbarComponent,
    HomeComponent,
    SubheaderComponent,
    FooterComponent,
    NotificationBellComponent
  ]
})
export class LayoutModule { }
