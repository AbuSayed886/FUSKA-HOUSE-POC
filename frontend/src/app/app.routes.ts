import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  {
    path: 'pos',
    canActivate: [authGuard, roleGuard('CASHIER', 'ADMIN')],
    loadComponent: () => import('./features/pos/pos.component').then(m => m.PosComponent)
  },
  {
    path: 'kitchen',
    canActivate: [authGuard, roleGuard('KITCHEN', 'ADMIN')],
    loadComponent: () => import('./features/kitchen/kitchen.component').then(m => m.KitchenComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('ADMIN')],
    loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'menu', loadComponent: () => import('./features/admin/menu-management.component').then(m => m.MenuManagementComponent) },
      { path: 'users', loadComponent: () => import('./features/admin/user-management.component').then(m => m.UserManagementComponent) },
      { path: 'reports', loadComponent: () => import('./features/admin/reports.component').then(m => m.ReportsComponent) },
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
