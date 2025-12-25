import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { RegistrationComponent } from '../auth/registration/registration.component';
import { AuthGuard } from '../auth/auth.guard';

// Administration
import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { MonumentComponent } from 'src/app/feature-modules/administration/monument/monument.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/user-management/user-management.component';
import { RatingsOverviewComponent } from 'src/app/feature-modules/administration/ratings-overview/ratings-overview.component';
import { FacilitiesComponent } from 'src/app/feature-modules/administration/facilities/facilities.component';
import { ChallengeListComponent } from 'src/app/feature-modules/administration/challenge-list/challenge-list.component';
import { ChallengeFormComponent } from 'src/app/feature-modules/administration/challenge-form/challenge-form.component';

// Stakeholders
import { ProfilePageComponent } from 'src/app/feature-modules/stakeholders/user-profile/profile-page/profile-page.component';
import { EditProfilePageComponent } from 'src/app/feature-modules/stakeholders/user-profile/edit-profile-page/edit-profile-page.component';
import { RatingsComponent } from 'src/app/feature-modules/stakeholders/ratings/ratings.component';
import { TouristPreferencesComponent } from 'src/app/feature-modules/stakeholders/tourist-preferences/tourist-preferences.component';
import { DiaryListComponent } from 'src/app/feature-modules/stakeholders/diary-list/diary-list.component';
import { DiaryFormComponent } from 'src/app/feature-modules/stakeholders/diary-form/diary-form.component';
import { DiaryDetailsComponent } from 'src/app/feature-modules/stakeholders/diary-details/diary-details.component';

// Tours
import { ToursComponent } from 'src/app/feature-modules/tour-authoring/tours/tours.component';
import { TourEditComponent } from 'src/app/feature-modules/tour-authoring/tour-edit/tour-edit.component';
import { TourCreateComponent } from 'src/app/feature-modules/tour-authoring/tour-create/tour-create.component';
import { SessionViewComponent } from 'src/app/feature-modules/tour-execution/session-view/session-view.component';

// Notifications
import { NotificationsPageComponent } from 'src/app/feature-modules/layout/notifications-page/notifications-page.component';


const routes: Routes = [
  { path: 'home', component: HomeComponent },

  // Auth
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },

  // Stakeholder profile
  { path: 'profile', component: ProfilePageComponent, canActivate: [AuthGuard] },
  { path: 'profile/edit', component: EditProfilePageComponent, canActivate: [AuthGuard] },
  { path: 'clubs', loadChildren: () => import('src/app/feature-modules/stakeholders/stakeholders-module').then(m => m.StakeholdersModule) },

  // Notifications
  { path: 'notifications', component: NotificationsPageComponent, canActivate: [AuthGuard] },

  // Admin
  { path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard] },
  { path: 'monument', component: MonumentComponent, canActivate: [AuthGuard] },
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },
  { path: 'admin/ratings', component: RatingsOverviewComponent, canActivate: [AuthGuard] },
  { path: 'facilities', component: FacilitiesComponent, canActivate: [AuthGuard] },
  { path: 'administration/challenges', component: ChallengeListComponent, canActivate: [AuthGuard] },
  { path: 'administration/challenges/form', component: ChallengeFormComponent, canActivate: [AuthGuard] },
  { path: 'administration/challenges/form/:id', component: ChallengeFormComponent, canActivate: [AuthGuard] },

  // Ratings (turista/autor)
  { path: 'ratings', component: RatingsComponent },

  // Tours
  { path: 'tours', component: ToursComponent, canActivate: [AuthGuard] },
  { path: 'tours/new', component: TourCreateComponent, canActivate: [AuthGuard] },
  { path: 'tours/:id/edit', component: TourEditComponent, canActivate: [AuthGuard] },

  // Tour Map Module
  {
    path: 'tour-map',
    loadChildren: () =>
      import('src/app/feature-modules/tour-map/tour-map.module').then(m => m.TourMapModule)
  },

  // Tour Execution 
  {
    path: 'tour-session/:tourId',
    component: SessionViewComponent
  }, 
  
  // My Tours
  {
     path: 'my-tours',
     loadChildren: () => import('../../feature-modules/my-tours/my-tours.module').then(m => m.MyToursModule)
           
  },

  // Blog 
  {
    path: 'blog',
    loadChildren: () =>
      import('src/app/feature-modules/blog/blog.module').then(m => m.BlogModule)
  },
  // Tourist preferences
  {path: 'tourist/preferences', component: TouristPreferencesComponent, canActivate: [AuthGuard]},

  // Diaries
  { path: 'diaries', component: DiaryListComponent, canActivate: [AuthGuard] },
  { path: 'diaries/new', component: DiaryFormComponent, canActivate: [AuthGuard] },
  { path: 'diaries/:id', component: DiaryDetailsComponent, canActivate: [AuthGuard] },
  { path: 'diaries/edit/:id', component: DiaryFormComponent, canActivate: [AuthGuard] },

  // Tour Problem Module
  { path: 'tour-problem', loadChildren: () => import('src/app/feature-modules/tour-execution/tour-problem.module').then(m => m.TourProblemModule), canActivate: [AuthGuard] },

  // Tour Display
    { path: 'public/tours', loadChildren: () => import('src/app/feature-modules/tour-display/tour-display.module').then(m => m.TourDisplayModule), canActivate: [AuthGuard] },

  // Tour review
  { path: 'tours/:tourId/review', loadChildren: () => import('src/app/feature-modules/tour-display/review-form.module').then(m => m.ReviewFormModule), canActivate: [AuthGuard]}

];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
