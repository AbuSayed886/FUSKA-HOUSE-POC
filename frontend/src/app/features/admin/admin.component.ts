import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule,
    MatIconModule, MatButtonModule
  ],
  template: `
    <div class="admin-layout">
      <mat-toolbar class="admin-toolbar">
        <div class="toolbar-left">
          <mat-icon class="brand-icon">restaurant</mat-icon>
          <span class="brand-name">Fuska House</span>
          <span class="toolbar-divider">|</span>
          <span class="toolbar-role">Admin Panel</span>
        </div>
        <div class="toolbar-right">
          <span class="user-info">{{ currentUser?.fullName }}</span>
          <button mat-icon-button (click)="logout()">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </mat-toolbar>

      <div class="admin-body">
        <nav class="sidebar">
          <a routerLink="dashboard" routerLinkActive="active" class="nav-item">
            <mat-icon>dashboard</mat-icon>
            <span>Dashboard</span>
          </a>
          <a routerLink="menu" routerLinkActive="active" class="nav-item">
            <mat-icon>restaurant_menu</mat-icon>
            <span>Menu Setup</span>
          </a>
          <a routerLink="users" routerLinkActive="active" class="nav-item">
            <mat-icon>people</mat-icon>
            <span>Users</span>
          </a>
          <a routerLink="reports" routerLinkActive="active" class="nav-item">
            <mat-icon>assessment</mat-icon>
            <span>Reports</span>
          </a>
          <div class="nav-spacer"></div>
          <a routerLink="/pos" class="nav-item nav-secondary">
            <mat-icon>point_of_sale</mat-icon>
            <span>Go to POS</span>
          </a>
          <a routerLink="/kitchen" class="nav-item nav-secondary">
            <mat-icon>kitchen</mat-icon>
            <span>Kitchen View</span>
          </a>
        </nav>

        <main class="admin-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .admin-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: var(--fuska-bg-dark);
    }

    .admin-toolbar {
      background: linear-gradient(90deg, #1a1a2e, #16213e) !important;
      color: #fff;
      border-bottom: 2px solid var(--fuska-primary);
      display: flex;
      justify-content: space-between;
      padding: 0 20px;
      height: 56px;
    }

    .toolbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand-icon { color: var(--fuska-primary); }
    .brand-name { font-weight: 700; font-size: 18px; }
    .toolbar-divider { color: #555; }
    .toolbar-role { color: var(--fuska-primary-light); font-size: 14px; }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-info { color: #ccc; font-size: 14px; }

    .admin-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    .sidebar {
      width: 220px;
      background: var(--fuska-bg-card);
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      padding: 12px 8px;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      color: #999;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .nav-item:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #fff;
    }

    .nav-item.active {
      background: rgba(255, 140, 0, 0.15);
      color: var(--fuska-primary-light);
    }

    .nav-item.active mat-icon { color: var(--fuska-primary); }

    .nav-spacer { flex: 1; }

    .nav-secondary {
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      margin-top: 4px;
      padding-top: 12px;
    }

    .admin-content {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }
  `]
})
export class AdminComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  currentUser = this.authService.getCurrentUser();

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
