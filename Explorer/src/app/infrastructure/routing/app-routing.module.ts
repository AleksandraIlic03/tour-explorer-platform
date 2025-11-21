import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { TouristPreferencesComponent } from 'src/app/feature-modules/stakeholders/tourist-preferences/tourist-preferences.component';
import { AuthGuard } from '../auth/auth.guard';
import { RegistrationComponent } from '../auth/registration/registration.component';
import { EditProfilePageComponent } from 'src/app/feature-modules/stakeholders/pages/edit-profile-page/edit-profile-page.component';
import { ProfilePageComponent } from 'src/app/feature-modules/stakeholders/pages/profile-page/profile-page.component';
import { ToursComponent } from 'src/app/feature-modules/tour-authoring/tours/tours.component';
import { MonumentComponent } from 'src/app/feature-modules/administration/monument/monument.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/user-management/user-management.component';

const routes: Routes = [
  {path: 'home', component: HomeComponent},
  {path: 'login', component: LoginComponent},
  {path: 'register', component: RegistrationComponent},
  {path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard],},
  {path: 'profile', component: ProfilePageComponent, canActivate: [AuthGuard] },
  {path: 'profile/edit', component: EditProfilePageComponent, canActivate: [AuthGuard] },

  {path: 'tours', component: ToursComponent, canActivate: [AuthGuard]},
  {path: 'monument', component: MonumentComponent, canActivate: [AuthGuard],},
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },
  {
    path: 'blog',
    loadChildren: () =>
      import('src/app/feature-modules/blog/blog.module').then(m => m.BlogModule)
  },
  {path: 'tourist/preferences', component: TouristPreferencesComponent, canActivate: [AuthGuard]}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
