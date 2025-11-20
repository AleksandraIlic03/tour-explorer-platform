import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { AuthGuard } from '../auth/auth.guard';
import { RegistrationComponent } from '../auth/registration/registration.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/user-management/user-management.component';
import { RatingsComponent } from 'src/app/feature-modules/stakeholders/ratings/ratings.component';
import { RatingsOverviewComponent } from 'src/app/feature-modules/administration/ratings-overview/ratings-overview.component';

const routes: Routes = [
  {path: 'home', component: HomeComponent},
  {path: 'login', component: LoginComponent},
  {path: 'register', component: RegistrationComponent},
  {path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard],},
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },
  { path: 'ratings', component: RatingsComponent },
  { path: 'admin/ratings', component: RatingsOverviewComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
