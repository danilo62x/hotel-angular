import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () =>
      import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/public/home.page').then((m) => m.HomePageComponent),
      },
      {
        path: 'quartos',
        loadComponent: () =>
          import('./pages/public/rooms.page').then((m) => m.RoomsPageComponent),
      },
      {
        path: 'quartos/:slug',
        loadComponent: () =>
          import('./pages/public/room-detail.page').then((m) => m.RoomDetailPageComponent),
      },
      {
        path: 'comodidades',
        loadComponent: () =>
          import('./pages/public/amenities.page').then((m) => m.AmenitiesPageComponent),
      },
      {
        path: 'sobre',
        loadComponent: () => import('./pages/public/about.page').then((m) => m.AboutPageComponent),
      },
      {
        path: 'contato',
        loadComponent: () =>
          import('./pages/public/contact.page').then((m) => m.ContactPageComponent),
      },
    ],
  },

  // Auth (blank layout)
  {
    path: 'login',
    loadComponent: () => import('./pages/public/login.page').then((m) => m.LoginPageComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/public/register.page').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'esqueci-senha',
    loadComponent: () =>
      import('./pages/public/forgot-password.page').then((m) => m.ForgotPasswordPageComponent),
  },

  // App (authenticated — PMS, AppLayout sidebar + topbar)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/app/dashboard.page').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'reservas',
        loadComponent: () =>
          import('./pages/app/reservations.page').then((m) => m.ReservationsPageComponent),
      },
      {
        path: 'mapa',
        loadComponent: () =>
          import('./pages/app/room-map.page').then((m) => m.RoomMapPageComponent),
      },
      {
        path: 'checkin',
        loadComponent: () =>
          import('./pages/app/checkin.page').then((m) => m.CheckinPageComponent),
      },
      {
        path: 'hospedes',
        loadComponent: () =>
          import('./pages/app/guests.page').then((m) => m.GuestsPageComponent),
      },
      {
        path: 'tarifas',
        loadComponent: () => import('./pages/app/rates.page').then((m) => m.RatesPageComponent),
      },
      {
        path: 'configuracoes',
        loadComponent: () =>
          import('./pages/app/settings.page').then((m) => m.SettingsPageComponent),
      },
    ],
  },

  {
    path: '**',
    loadComponent: () => import('./pages/app/not-found.page').then((m) => m.NotFoundPageComponent),
  },
];
