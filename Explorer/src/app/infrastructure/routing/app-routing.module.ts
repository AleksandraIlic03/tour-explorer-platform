import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { RegistrationComponent } from '../auth/registration/registration.component';
import { AuthGuard } from '../auth/auth.guard';

// Administration
import { EquipmentComponent } from 'src/app/feature-modules/administration/components/equipment/equipment.component';
import { EquipmentFormComponent } from 'src/app/feature-modules/administration/components/equipment-form/equipment-form.component';
import { MonumentComponent } from 'src/app/feature-modules/administration/components/monument/monument.component';
import { MonumentFormComponent } from 'src/app/feature-modules/administration/components/monument-form/monument-form.component';
import { UserManagementComponent } from 'src/app/feature-modules/administration/components/user-management/user-management.component';
import { UserFormComponent } from 'src/app/feature-modules/administration/components/user-form/user-form.component';
import { RatingsOverviewComponent } from 'src/app/feature-modules/administration/components/ratings-overview/ratings-overview.component';
import { FacilitiesComponent } from 'src/app/feature-modules/administration/components/facilities/facilities.component';
import { FacilityFormComponent } from 'src/app/feature-modules/administration/components/facility-form/facility-form.component';
import { TouristWalletsComponent } from 'src/app/feature-modules/administration/components/tourist-wallets/tourist-wallets.component';

// Stakeholders
import { ProfilePageComponent } from 'src/app/feature-modules/stakeholders/user-profile/profile-page/profile-page.component';
import { EditProfilePageComponent } from 'src/app/feature-modules/stakeholders/user-profile/edit-profile-page/edit-profile-page.component';
import { RatingsComponent } from 'src/app/feature-modules/stakeholders/components/ratings/ratings.component';
import { TouristPreferencesComponent } from 'src/app/feature-modules/stakeholders/components/tourist-preferences/tourist-preferences.component';
import { PremiumComponent } from 'src/app/feature-modules/stakeholders/components/premium-details/premium-details.component';

// Tours
import { ToursComponent } from 'src/app/feature-modules/tour-authoring/components/tours/tours.component';
import { TourEditComponent } from 'src/app/feature-modules/tour-authoring/components/tour-edit/tour-edit.component';
import { TourCreateComponent } from 'src/app/feature-modules/tour-authoring/components/tour-create/tour-create.component';
import { SessionViewComponent } from 'src/app/feature-modules/tour-execution/components/session-view/session-view.component';
import { AuthorAnalyticsComponent } from 'src/app/feature-modules/tour-authoring/components/author-analytics/author-analytics.component';
import { TourRequestListComponent } from 'src/app/feature-modules/tour-request/components/tour-request-list/tour-request-list.component';
import { TourRequestFormComponent } from 'src/app/feature-modules/tour-request/components/tour-request-form/tour-request-form.component';
import { SponsorshipPurchaseComponent } from 'src/app/feature-modules/tour-authoring/components/sponsorship-purchase/sponsorship-purchase.component';

// Notifications
import { NotificationsPageComponent } from 'src/app/feature-modules/layout/notifications-page/notifications-page.component';
import { AllProfilesComponent } from 'src/app/feature-modules/stakeholders/user-profile/all-profiles/all-profiles.component';

// Tour Sales
import { TourSaleComponent } from 'src/app/feature-modules/tour-authoring/components/tour-sales/tour-sales.component';
import { TourSaleCreateComponent } from 'src/app/feature-modules/tour-authoring/components/tour-sale-create/tour-sale-create.component';
import { TourSaleEditComponent } from 'src/app/feature-modules/tour-authoring/components/tour-sale-edit/tour-sale-edit.component';

import { CouponComponent } from 'src/app/feature-modules/marketplace/coupon/components/coupon.component';
// Marketplace
import { BundlesComponent } from 'src/app/feature-modules/marketplace/bundles/bundles.component';
import { WalletTransactionsComponent } from 'src/app/feature-modules/marketplace/wallet/wallet-transactions.component';

// Tour Request
import { AuthorTourRequestListComponent } from 'src/app/feature-modules/tour-request/components/author-tour-request-list/author-tour-request-list.component';
// Planner
import { PlannerComponent } from 'src/app/feature-modules/planner/components/planner/planner.component';

const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },

  // Auth
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },

  // Stakeholder profile
  { path: 'profile', component: ProfilePageComponent, canActivate: [AuthGuard] },
  { path: 'profile/edit', component: EditProfilePageComponent, canActivate: [AuthGuard] },
  { path: 'clubs', loadChildren: () => import('src/app/feature-modules/stakeholders/stakeholders-module').then(m => m.StakeholdersModule) },
  { path: 'stakeholders', loadChildren: () => import('src/app/feature-modules/stakeholders/stakeholders-module').then(m => m.StakeholdersModule), canActivate: [AuthGuard] },
  { path: 'profile/:id', component: ProfilePageComponent, data: { publicView: true}},
  { path: 'send-message', component: AllProfilesComponent, canActivate: [AuthGuard] },
  { path: 'premium', component: PremiumComponent, canActivate: [AuthGuard], data: { roles: ['tourist', 'author'] }},


  // Notifications
  { path: 'notifications', component: NotificationsPageComponent, canActivate: [AuthGuard] },

  // Admin
  { path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard] },
  { path: 'equipment/new', component: EquipmentFormComponent, canActivate: [AuthGuard] },
  { path: 'equipment/:id/edit', component: EquipmentFormComponent, canActivate: [AuthGuard] },
  { path: 'monument', component: MonumentComponent, canActivate: [AuthGuard] },
  { path: 'monument/new', component: MonumentFormComponent, canActivate: [AuthGuard] },
  { path: 'monument/:id/edit', component: MonumentFormComponent, canActivate: [AuthGuard] },
  { path: 'users', component: UserManagementComponent, canActivate: [AuthGuard] },
  { path: 'users/new', component: UserFormComponent, canActivate: [AuthGuard] },
  { path: 'admin/ratings', component: RatingsOverviewComponent, canActivate: [AuthGuard] },
  { path: 'facilities', component: FacilitiesComponent, canActivate: [AuthGuard] },
  { path: 'facilities/new', component: FacilityFormComponent, canActivate: [AuthGuard] },
  { path: 'facilities/:id/edit', component: FacilityFormComponent, canActivate: [AuthGuard] },
  { path: 'tourist-wallets', component: TouristWalletsComponent, canActivate: [AuthGuard] },

  // Challenges (admin and tourist)
  { path: 'administration/challenges', loadChildren: () => import('src/app/feature-modules/challenges/challenges.module').then(m => m.ChallengesModule), canActivate: [AuthGuard] },
  { path: 'tourist/challenges', loadChildren: () => import('src/app/feature-modules/challenges/challenges.module').then(m => m.ChallengesModule), canActivate: [AuthGuard]},

  { path: 'challenges', loadChildren: () => import('src/app/feature-modules/challenges/challenges.module').then(m => m.ChallengesModule), canActivate: [AuthGuard] },

  // Ratings (turista/autor)
  { path: 'ratings', component: RatingsComponent },

  // Tours
  { path: 'tours', component: ToursComponent, canActivate: [AuthGuard] },
  { path: 'tours/new', component: TourCreateComponent, canActivate: [AuthGuard] },
  { path: 'tours/:id/edit', component: TourEditComponent, canActivate: [AuthGuard] },
  { path: 'tours/:id/sponsor', component: SponsorshipPurchaseComponent, canActivate: [AuthGuard] },

  { path: 'tours/sales', component: TourSaleComponent, canActivate: [AuthGuard] },
  { path: 'tours/sales/new', component: TourSaleCreateComponent, canActivate: [AuthGuard] },
  { path: 'tours/sales/:id/edit', component: TourSaleEditComponent, canActivate: [AuthGuard] },

  { path: 'tours/search', loadChildren: () => import('src/app/feature-modules/tour-search/tour-search.module').then(m => m.TourSearchModule) },

  { path: 'tour-request', component: TourRequestListComponent, canActivate: [AuthGuard] },
  { path: 'tour-request/create', component: TourRequestFormComponent, canActivate: [AuthGuard]},
  { path: 'tour-request/form', component: TourRequestFormComponent, canActivate: [AuthGuard] },
  { path: 'tour-request/form/:id', component: TourRequestFormComponent, canActivate: [AuthGuard] },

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

  // Tour Problem Module
  { path: 'tour-problem', loadChildren: () => import('src/app/feature-modules/tour-execution/tour-problem.module').then(m => m.TourProblemModule), canActivate: [AuthGuard] },

  // Tour Display
    { path: 'public/tours', loadChildren: () => import('src/app/feature-modules/tour-display/tour-display.module').then(m => m.TourDisplayModule), canActivate: [AuthGuard] },

  // Tour review
  { path: 'tours/:tourId/review', loadChildren: () => import('src/app/feature-modules/tour-display/review-form.module').then(m => m.ReviewFormModule), canActivate: [AuthGuard]},

  // Author Analytics
  { path: 'author/analytics', component: AuthorAnalyticsComponent, canActivate: [AuthGuard] },

   // Coupons
  { path: 'coupons', component: CouponComponent, canActivate: [AuthGuard] },

  // Marketplace
  { path: 'bundles', component: BundlesComponent, canActivate: [AuthGuard], data: { role: 'author' }},
  { path: 'wallet/transactions', component: WalletTransactionsComponent, canActivate: [AuthGuard] },

  // Tour requests
  { path: 'author/tour-requests', component: AuthorTourRequestListComponent, canActivate: [AuthGuard] },
  // Planner
  { path: 'planner', component: PlannerComponent, canActivate: [AuthGuard]}
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
