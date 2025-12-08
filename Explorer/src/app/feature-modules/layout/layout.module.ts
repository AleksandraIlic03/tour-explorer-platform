import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeComponent } from './home/home.component';
import { NavbarComponent } from './navbar/navbar.component';
import { SubheaderComponent } from './subheader/subheader.component';
import { FooterComponent } from './footer/footer.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { RouterModule } from '@angular/router';
import { MarketplaceModule } from '../marketplace/marketplace.module';

@NgModule({
  declarations: [
    HomeComponent,
    NavbarComponent,
    SubheaderComponent,
    FooterComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    MarketplaceModule
  ],
  exports: [
    NavbarComponent,
    HomeComponent,
    SubheaderComponent,
    FooterComponent
  ]
})
export class LayoutModule { }
